// The cases of the Capture Sheet, run against the base script.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { Project } from './project.mjs';

// A one-pixel PNG, the smallest picture a cell can hold.
const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==', 'base64');
const PNG_SIGNATURE = '89504e470d0a1a0a';

let project;
beforeEach(() => {
  project = new Project().write('shots/ref.png', PIXEL).write('shots/before.png', PIXEL).write('shots/after.png', PIXEL);
});
afterEach(() => project.remove());

const sheet = (rows) => project.write('shots/sheet.json', JSON.stringify({
  title: 'Head, after the jaw fix',
  columns: [{ name: 'Reference', reference: true }, 'Before', 'After'],
  rows,
}));
const make = (out) => project.run('capture-sheet.mjs', join(project.root, 'shots/sheet.json'), join(project.root, out));

test('a sheet with every row and column named saves, each picture named in it', () => {
  sheet([{ name: 'Front', cells: ['ref.png', 'before.png', { image: 'after.png', label: 'lean' }] }]);
  const result = make('sheet.svg');
  assert.equal(result.status, 0, result.output);
  const svg = readFileSync(join(project.root, 'sheet.svg'), 'utf8');
  for (const name of ['Front, Reference, example', 'Front, Before', 'Front, After, lean', 'Reference (example)', 'Head, after the jaw fix']) {
    assert.ok(svg.includes(`>${name}<`), `${name} missing from the sheet`);
  }
  assert.equal(svg.match(/<image /g).length, 3);
});

test('a row without a name refuses, naming the row, and saves nothing', () => {
  sheet([{ name: 'Front', cells: ['ref.png', 'before.png', 'after.png'] }, { name: ' ', cells: ['ref.png', null, 'after.png'] }]);
  const result = make('sheet.svg');
  assert.equal(result.status, 1);
  assert.match(result.output, /row 2 has no name/);
  assert.equal(existsSync(join(project.root, 'sheet.svg')), false);
});

test('a PNG draws the sheet at its full size', async () => {
  sheet([{ name: 'Front three quarters', cells: ['ref.png', 'before.png', 'after.png'] }]);
  const result = make('sheet.png');
  assert.equal(result.status, 0, result.output);
  const png = readFileSync(join(project.root, 'sheet.png'));
  assert.equal(png.subarray(0, 8).toString('hex'), PNG_SIGNATURE);
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1704, 648]);
});
