#!/usr/bin/env node
// The Wiki Page Check: compiles every page a commit stages the way the wiki build does, and refuses a page the
// build would fail on, so the wiki works at every commit without a full build.
//
// usage: wiki-page-check.mjs
//
// Run from the root of the project, as a step of the pre-commit hook. The wiki's root is the docs folder
// coentrify.json names when it holds .vitepress, or the project's root when that holds it. A project with no
// VitePress wiki passes.
//
// - Each staged page the wiki serves, read at its staged text, goes through the wiki's own markdown renderer,
//   from the wiki's config, and Vue's template compiler, as the build compiles it.
// - A compiler error refuses, naming the page, the error, the text it stands at, and the fix: a bare tag in
//   code marks, and braces in a code block or under v-pre.
// - A front matter that does not parse refuses, naming the page, the line and the fix: a value that holds a colon and
//   a space in quotes.
// - A page is named once, by its first error, since the errors after it follow from it, such as the wrapper's
//   div the build puts around the page left unclosed.
// - A page the wiki excludes, and a commit that stages no page, read nothing, and the wiki is never loaded.
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { posix, relative, resolve } from 'node:path';
import { finish, project, stagedChanges, stagedText } from './docs-checks.mjs';

const NAME = 'wiki pages';
const CONFIG_FOLDER = '.vitepress';
const MARKDOWN = '.md';
const NEAR = 40;
const INNER = '<div>';
const WRAPPER = `<template>${INNER}`;
const FIX = 'Put a bare tag in code marks, `<name>`, and braces in a code block or under v-pre (VitePress Wiki)';
const FRONT_FIX = 'Put a value that holds a colon and a space in quotes, double ones where it holds an apostrophe, on that line or the one above (Ticket Template)';

// The wiki's root: the docs folder when it holds the wiki's config, or the project's root.
function wikiRoot(docs) {
  return [docs, '.'].find((folder) => existsSync(posix.join(folder, CONFIG_FOLDER)));
}

// The compiled text from an error on, to the end of its line, so the refusal shows what the page said.
function near(source, offset) {
  const words = source.slice(offset, offset + NEAR).split('\n')[0].trim();
  return words.length > 0 ? `, at "${words}"` : '';
}

// What a front matter that does not parse says, from the YAML error. Its lines count from the page's first.
function frontProblem({ reason, message, mark }, text) {
  const line = mark?.line;
  const at = line === undefined ? '' : ` at line ${line + 1}, "${text.split('\n')[line]?.trim()}"`;
  return `the front matter does not parse${at}: ${reason ?? message}. ${FRONT_FIX}`;
}

const { docs } = project();
const root = wikiRoot(docs);
const staged = stagedChanges().map(({ path }) => path).filter((path) => path.endsWith(MARKDOWN));
const problems = [];

if (root !== undefined && staged.length > 0) {
  const require = createRequire(import.meta.url);
  let wiki;
  let compiler;
  try {
    wiki = await import(require.resolve('vitepress', { paths: [process.cwd(), import.meta.dirname] }));
    compiler = await import(require.resolve('vue/compiler-sfc', { paths: [process.cwd(), import.meta.dirname] }));
  } catch {
    wiki = undefined;
  }
  if (wiki !== undefined) {
    const config = await wiki.resolveConfig(resolve(root), 'build', 'production');
    const served = new Set(config.pages);
    const pages = staged.filter((path) => served.has(relative(config.srcDir, resolve(path)).split('\\').join('/')));
    if (pages.length > 0) {
      const markdown = await wiki.createMarkdownRenderer(config.srcDir, config.markdown, config.site.base, config.logger);
      for (const path of pages) {
        const relativePath = relative(config.srcDir, resolve(path)).split('\\').join('/');
        const page = stagedText(path);
        let html;
        try {
          html = markdown.render(page, { path: resolve(path), relativePath, cleanUrls: config.cleanUrls });
        } catch (error) {
          if (error.name !== 'YAMLException') {
            throw error;
          }
          problems.push(`${path}: ${frontProblem(error, page)}`);
          continue;
        }
        const source = `${WRAPPER}${html}</div></template>`;
        const { descriptor, errors } = compiler.parse(source, { filename: path });
        let text = source;
        let opening = WRAPPER.length;
        let found = errors;
        if (found.length === 0 && descriptor.template) {
          text = descriptor.template.content;
          opening = INNER.length;
          found = compiler.compileTemplate({ source: text, filename: path, id: path }).errors;
        }
        const cause = found.find((error) => typeof error === 'string' || (error.loc?.start.offset ?? opening) >= opening);
        if (cause !== undefined) {
          const message = typeof cause === 'string' ? cause : cause.message;
          const offset = typeof cause === 'string' ? undefined : cause.loc?.start.offset;
          problems.push(`${path}: ${message.replace(/\.$/, '')}${offset === undefined ? '' : near(text, offset)}. ${FIX}`);
        }
      }
    }
  }
}

finish(NAME, problems);
