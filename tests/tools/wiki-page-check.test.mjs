// The cases of the Wiki Page Check spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => project?.remove());

const WIKI = { 'docs/.vitepress/config.mjs': "export default { srcExclude: ['drafts/**'] };\n" };

function check(files) {
  project = new Project().commit(WIKI).stage(files);
  return project.run('wiki-page-check.mjs');
}

test('a page with a bare word in angle brackets refuses, naming the page, the words and the fix', () => {
  const result = check({ 'docs/features/lamp.md': '# Lamp\n\nA <name> stands here.\n' });
  assert.equal(result.status, 1);
  assert.match(result.output, /docs\/features\/lamp\.md: Element is missing end tag, at "<name> stands here\.<\/p>"\. Put a bare tag in code marks/);
});

test('a page with unclosed braces refuses, inline code included, once by its cause', () => {
  const result = check({ 'docs/features/lamp.md': '# Lamp\n\nInline `{{ open` here.\n' });
  assert.equal(result.status, 1);
  assert.match(result.output, /Interpolation end sign was not found/);
  assert.equal(result.output.match(/^- /gm).length, 1, result.output);
});

test('a page with an expression that does not parse refuses, at the expression', () => {
  const result = check({ 'docs/features/lamp.md': '# Lamp\n\nTwo {{ a b }} words.\n' });
  assert.equal(result.status, 1);
  assert.match(result.output, /lamp\.md: Error parsing JavaScript expression.*at "a b \}\} words/);
});

test('a page with a tag in code marks, braces in a code block, front matter and closed html passes', () => {
  const result = check({
    'docs/features/lamp.md': '---\ntitle: Lamp\n---\n\n# Lamp\n\nA `<name>` and <span>a span</span>.\n\n```\n{{ open\n```\n',
  });
  assert.equal(result.status, 0, result.output);
});

const ticket = (size) => `---\nid: FEAT-1\nsize: ${size}\ngo: 2026-10-23#1405\n---\n\n# Lamp\n`;

test('a front matter that does not parse refuses, naming the page, the line and the fix, beside the other pages', () => {
  const result = check({ 'docs/a.md': ticket('large, uncut: every page changes at once'), 'docs/b.md': '# Lamp\n\nA <name> here.\n' });
  assert.equal(result.status, 1);
  assert.match(result.output, /docs\/a\.md: the front matter does not parse at line 3, "size: large, uncut: every page changes at once": .*Put a value that holds a colon and a space in quotes/);
  assert.match(result.output, /docs\/b\.md: Element is missing end tag/);
  assert.doesNotMatch(result.output, /^\s+at /m, 'no stack');
});

test('a value in quotes that holds a colon passes', () => {
  const result = check({ 'docs/a.md': ticket("'large, uncut: every page changes at once'") });
  assert.equal(result.status, 0, result.output);
});

test('a page the wiki excludes, a page left unstaged and a commit of no page read nothing', () => {
  const excluded = check({ 'docs/drafts/lamp.md': '# Lamp\n\nA <name> here.\n' });
  assert.equal(excluded.status, 0, excluded.output);
  project.remove();
  project = new Project().commit(WIKI).stage({ 'src/lamp.ts': 'export const lamp = 1;\n' });
  project.write('docs/features/lamp.md', '# Lamp\n\nA <name> here.\n');
  const unstaged = project.run('wiki-page-check.mjs');
  assert.equal(unstaged.status, 0, unstaged.output);
});

test('the staged text is read, never the working tree', () => {
  project = new Project().commit(WIKI).stage({ 'docs/features/lamp.md': '# Lamp\n\nA <name> here.\n' });
  project.write('docs/features/lamp.md', '# Lamp\n\nA `<name>` here.\n');
  assert.equal(project.run('wiki-page-check.mjs').status, 1);
});

test('a project with no VitePress wiki passes', () => {
  project = new Project().stage({ 'docs/features/lamp.md': '# Lamp\n\nA <name> here.\n' });
  const result = project.run('wiki-page-check.mjs');
  assert.equal(result.status, 0, result.output);
});
