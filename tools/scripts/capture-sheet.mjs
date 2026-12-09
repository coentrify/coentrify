#!/usr/bin/env node
// The Capture Sheet: composes captures and references into one still, each picture named in the picture itself
// (Review Every Capture: Close-Ups And References).
//
// usage: capture-sheet.mjs <sheet.json> <out.svg|out.png>
//
// The sheet's JSON holds its columns and its rows, and an optional title:
//
//   { "title": "Head, after the jaw fix",
//     "columns": [{ "name": "Reference", "reference": true }, "Before", "After"],
//     "rows": [{ "name": "Front", "cells": ["ref-front.png", "before-front.png", "after-front.png"] }] }
//
// A column is a name, or an object with its name and reference set where it holds the references. A row has a
// name and a cell per column: the path of an image, relative to the JSON's folder, an object with the image and
// a label of its own, or null for a blank. Each cell is named in the picture by its row and its column, and a
// reference's name says example. A row or a column without a name refuses, named by its number, as does a row
// whose cells miss its columns and an image that is not there, so no picture goes unnamed.
//
// An SVG out holds every image inside it. A PNG out is the SVG drawn by Playwright's Chromium, from the
// project's own node_modules, or from beside the script.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Exit } from './exit.mjs';

const USAGE = 'usage: capture-sheet.mjs <sheet.json> <out.svg|out.png>';
const RULE = 'Review Every Capture: Close-Ups And References';
const CELL = 480;
const GAP = 16;
const LABEL = 40;
const HEADER = 44;
const TITLE = 52;
const ROW_NAME = 200;
const ROW_SIZE = 30;
const LETTER = 0.55;
const LEADING = 1.2;
const EXAMPLE = 'example';
const TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml' };

function fail(message) {
  console.error(`capture-sheet: ${message} (${RULE})`);
  throw new Exit(1);
}

function escape(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function named(name) {
  return typeof name === 'string' && name.trim() !== '';
}

function readColumns(columns) {
  if (!Array.isArray(columns) || columns.length === 0) {
    fail('the sheet has no columns. Give it a list of named columns');
  }
  return columns.map((column, index) => {
    const name = typeof column === 'string' ? column : column?.name;
    if (!named(name)) {
      fail(`column ${index + 1} has no name. Name it by what it shows, such as before, after or a variant`);
    }
    return { name: name.trim(), reference: column?.reference === true };
  });
}

function readRows(rows, columns, folder) {
  if (!Array.isArray(rows) || rows.length === 0) {
    fail('the sheet has no rows. Give it a list of named rows');
  }
  return rows.map((row, index) => {
    if (!named(row?.name)) {
      fail(`row ${index + 1} has no name. Name it by the thing and the view it shows`);
    }
    const name = row.name.trim();
    if (!Array.isArray(row.cells) || row.cells.length !== columns.length) {
      fail(`row ${index + 1}, ${name}, has ${row.cells?.length ?? 0} cells for ${columns.length} columns. Give it a cell per column, null for a blank`);
    }
    const cells = row.cells.map((cell, at) => {
      if (cell === null) {
        return null;
      }
      const image = typeof cell === 'string' ? cell : cell?.image;
      const path = resolve(folder, image ?? '');
      const type = TYPES[extname(path).toLowerCase()];
      if (!named(image) || !existsSync(path) || type === undefined) {
        fail(`row ${index + 1}, ${name}, column ${at + 1}: no image at ${image}. Give the path of a PNG, JPEG, WebP, GIF or SVG, relative to the sheet`);
      }
      const label = [name, columns[at].name, named(cell?.label) ? cell.label.trim() : null, columns[at].reference ? EXAMPLE : null];
      return { href: `data:${type};base64,${readFileSync(path).toString('base64')}`, label: label.filter(Boolean).join(', ') };
    });
    return { name, cells };
  });
}

// A text wider than its room, at about half its size a letter, is squeezed to the room.
function text(x, y, size, content, weight = 'normal', room = CELL - GAP) {
  const fit = content.length * size * LETTER > room ? ` textLength="${room}" lengthAdjust="spacingAndGlyphs"` : '';
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="middle" dominant-baseline="middle"${fit}>${escape(content)}</text>`;
}

// A row's name, wrapped by its words into the lines its column holds, centered beside its row.
function rowName(name, y) {
  const room = ROW_NAME - GAP;
  const lines = [];
  for (const word of name.split(/\s+/)) {
    const line = lines.length > 0 ? `${lines.at(-1)} ${word}` : word;
    if (lines.length > 0 && line.length * ROW_SIZE * LETTER <= room) {
      lines[lines.length - 1] = line;
    } else {
      lines.push(word);
    }
  }
  const first = y + CELL / 2 - ((lines.length - 1) * ROW_SIZE * LEADING) / 2;
  return lines.map((line, at) => text(GAP + room / 2, first + at * ROW_SIZE * LEADING, ROW_SIZE, line, 'bold', room)).join('\n');
}

function compose(sheet, columns, rows) {
  const top = named(sheet.title) ? TITLE : 0;
  const pitch = CELL + LABEL + GAP;
  const width = ROW_NAME + columns.length * (CELL + GAP) + GAP;
  const height = top + HEADER + rows.length * pitch + GAP;
  const parts = [`<rect width="${width}" height="${height}" fill="#fff"/>`];
  if (top > 0) {
    parts.push(text(width / 2, TITLE / 2, 34, sheet.title.trim(), 'bold', width - 2 * GAP));
  }
  columns.forEach((column, at) => {
    const x = ROW_NAME + GAP + at * (CELL + GAP);
    parts.push(text(x + CELL / 2, top + HEADER / 2, 30, column.reference ? `${column.name} (${EXAMPLE})` : column.name, 'bold'));
  });
  rows.forEach((row, index) => {
    const y = top + HEADER + index * pitch;
    parts.push(rowName(row.name, y));
    row.cells.forEach((cell, at) => {
      const x = ROW_NAME + GAP + at * (CELL + GAP);
      parts.push(`<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" fill="#eee"/>`);
      if (cell !== null) {
        parts.push(`<image x="${x}" y="${y}" width="${CELL}" height="${CELL}" preserveAspectRatio="xMidYMid meet" href="${cell.href}"/>`);
        parts.push(text(x + CELL / 2, y + CELL + LABEL / 2, 28, cell.label));
      }
    });
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="sans-serif" fill="#111">\n${parts.join('\n')}\n</svg>\n`;
  return { svg, width, height };
}

async function draw(svg, width, height, out) {
  let playwright;
  try {
    const require = createRequire(import.meta.url);
    playwright = await import(pathToFileURL(require.resolve('playwright', { paths: [process.cwd(), import.meta.dirname] })));
  } catch {
    fail('a PNG needs Playwright in the project. Install it, or save the sheet as an SVG');
  }
  const browser = await (playwright.chromium ?? playwright.default.chromium).launch();
  try {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(`<body style="margin:0">${svg}</body>`);
    await page.screenshot({ path: out, clip: { x: 0, y: 0, width, height } });
  } finally {
    await browser.close();
  }
}

const args = process.argv.slice(2);
if (args.length !== 2 || !/\.(svg|png)$/i.test(args[1])) {
  console.error(USAGE);
  throw new Exit(2);
}
const [input, out] = args;
let sheet;
try {
  sheet = JSON.parse(readFileSync(input, 'utf8'));
} catch (error) {
  fail(`cannot read ${input}: ${error.message}`);
}
const columns = readColumns(sheet.columns);
const rows = readRows(sheet.rows, columns, dirname(resolve(input)));
const { svg, width, height } = compose(sheet, columns, rows);
if (/\.svg$/i.test(out)) {
  writeFileSync(out, svg);
} else {
  await draw(svg, width, height, out);
}
console.log(`capture-sheet: ${out}, ${rows.length} rows by ${columns.length} columns, each picture named`);
