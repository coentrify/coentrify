// The cases of the Anchor Check spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => project?.remove());

function check(files) {
  project = new Project().stage(files);
  return project.run('anchor-check.mjs');
}

const LOG = 'docs/records/log/2026-10-25.md';

test('a link to a log entry passes against its heading, and refuses against another, naming the read-back', () => {
  const passed = check({ [LOG]: '# 2026-10-25\n\n## 12:57\n', 'docs/features/lamp.md': '[Asked](/records/log/2026-10-25#1257)\n' });
  assert.equal(passed.status, 0, passed.output);
  project.remove();
  const refused = check({ [LOG]: '# 2026-10-25\n\n## 12:55\n', 'docs/features/lamp.md': '[Asked](/records/log/2026-10-25#1257)\n' });
  assert.equal(refused.status, 1);
  assert.match(refused.output, /## 12:55 as #1255/);
});

test('a link to a day with no log refuses', () => {
  const result = check({ 'docs/features/lamp.md': '[Asked](/records/log/2026-10-25#1257)\n' });
  assert.equal(result.status, 1);
  assert.match(result.output, /no page for 2026-10-25/);
});

test("in a worktree, a link to a log entry open in the main checkout passes, and refuses where neither log holds it", () => {
  project = new Project().commit({ [LOG]: '# 2026-10-25\n' });
  project.git('worktree', 'add', '-q', '-b', 'builder', 'tree');
  project.write(LOG, '# 2026-10-25\n\n## 12:57\n');
  project.write('tree/docs/features/lamp.md', '[Asked](/records/log/2026-10-25#1257)\n');
  project.git('-C', 'tree', 'add', '-A');
  const passed = project.runIn('tree', 'anchor-check.mjs');
  assert.equal(passed.status, 0, passed.output);
  project.write(LOG, '# 2026-10-25\n\n## 12:55\n');
  const refused = project.runIn('tree', 'anchor-check.mjs');
  assert.equal(refused.status, 1);
  assert.match(refused.output, /## 12:55 as #1255/);
});

test('a link to the second entry of one time passes', () => {
  const result = check({ [LOG]: '# 2026-10-25\n\n## 12:57\n\n## 12:57\n', 'docs/features/lamp.md': '[Asked](/records/log/2026-10-25#1257-1)\n' });
  assert.equal(result.status, 0, result.output);
});

test("a ticket's go and feedback fields are held to the log", () => {
  const ticket = 'docs/development/features/FEAT-1-lamp.md';
  const passed = check({
    'docs/records/log/2026-10-23.md': '# 2026-10-23\n\n## 14:05\n',
    [ticket]: '---\ngo: 2026-10-23#1405\nfeedback: 2026-10-23#1405\n---\n\n# Lamp\n',
  });
  assert.equal(passed.status, 0, passed.output);
  project.remove();
  const refused = check({
    'docs/records/log/2026-10-23.md': '# 2026-10-23\n\n## 14:06\n',
    [ticket]: '---\ngo: 2026-10-23#1405\n---\n\n# Lamp\n',
  });
  assert.equal(refused.status, 1);
  assert.match(refused.output, /FEAT-1-lamp\.md:2, go/);
});

test('a link to a heading of a page passes, and refuses once the heading is gone', () => {
  const passed = check({ 'docs/features/upload.md': '# Upload\n\n## Retries\n', 'docs/features/lamp.md': '[Retries](/features/upload#retries)\n' });
  assert.equal(passed.status, 0, passed.output);
  project.stage({ 'docs/features/upload.md': '# Upload\n\n## Resumes\n' });
  const refused = project.run('anchor-check.mjs');
  assert.equal(refused.status, 1);
  assert.match(refused.output, /names no heading of docs\/features\/upload\.md/);
});

test('a link within its own page and a relative link are held as well', () => {
  const result = check({
    'docs/features/upload.md': '# Upload\n\n## Retries\n\nSee [Retries](#retries) and [Lamp](lamp.md#glow).\n',
    'docs/features/lamp.md': '# Lamp\n\n## Glow\n',
  });
  assert.equal(result.status, 0, result.output);
});

test('a link to another site with an anchor passes unread', () => {
  const result = check({ 'docs/features/lamp.md': '[Docs](https://example.com/page#nowhere)\n' });
  assert.equal(result.status, 0, result.output);
});

test('a link to a ticket by its id lands on a heading of the page that carries the id, open or archived', () => {
  const heal = 'docs/development/archive/healing/heal-17-a-gate.md';
  const passed = check({
    [heal]: '---\nid: HEAL-17\n---\n\n# A Gate\n\n## Issue For Coentrify\n',
    'docs/development/features/feat-1-lamp.md': '# Lamp\n\nSee [HEAL-17](/tickets/HEAL-17#issue-for-coentrify).\n',
  });
  assert.equal(passed.status, 0, passed.output);
  project.stage({ [heal]: '---\nid: HEAL-17\n---\n\n# A Gate\n\n## Filed\n' });
  const refused = project.run('anchor-check.mjs');
  assert.equal(refused.status, 1);
  assert.match(refused.output, /names no heading of docs\/development\/archive\/healing\/heal-17-a-gate\.md/);
});

test('a link to an id no page carries refuses, naming the id', () => {
  const result = check({ 'docs/features/lamp.md': '# Lamp\n\nSee [HEAL-999](/tickets/HEAL-999#done).\n' });
  assert.equal(result.status, 1);
  assert.match(result.output, /carries the id HEAL-999/);
});

test("the project's own pages under the standards are held, and a tracked standard stays out", () => {
  const settings = { modules: { behavior: { tracked: 'tracked', changed: 'customized' } } };
  const dead = '[Lamp](../docs/features/lamp.md#gone)\n';
  const files = {
    'docs/features/lamp.md': '# Lamp\n\n## Glow\n',
    'standards/behavior/tracked.md': `# Tracked\n\n${dead.replace('../docs', '../../docs')}`,
  };
  project = new Project(settings).stage({ ...files, 'standards/decisions.md': `# Decisions\n\n${dead}` });
  const decisions = project.run('anchor-check.mjs');
  assert.equal(decisions.status, 1);
  assert.match(decisions.output, /standards\/decisions\.md:3/);
  assert.doesNotMatch(decisions.output, /tracked\.md/);
  project.remove();
  project = new Project(settings).stage({ ...files, 'standards/behavior/changed.md': `# Changed\n\n${dead.replace('../docs', '../../docs')}` });
  assert.equal(project.run('anchor-check.mjs').status, 1);
  project.remove();
  project = new Project(settings).stage({ ...files, 'standards/behavior/own.md': `# Own\n\n${dead.replace('../docs', '../../docs')}` });
  assert.equal(project.run('anchor-check.mjs').status, 1);
  project.remove();
  project = new Project(settings).stage(files);
  assert.equal(project.run('anchor-check.mjs').status, 0, project.run('anchor-check.mjs').output);
});

test('a link to a missing page refuses, with and without an anchor, naming the page it looked for and the fix', () => {
  const result = check({ 'docs/features/lamp.md': '# Lamp\n\nSee [Upload](/features/upload) and [Retries](upload.md#retries).\n' });
  assert.equal(result.status, 1);
  assert.match(result.output, /lamp\.md:3: links \/features\/upload, and no page stands at docs\/features\/upload or features\/upload\. Point the link at a page that exists, or create the page/);
  assert.match(result.output, /links upload\.md#retries, and no page stands at docs\/features\/upload\.md/);
});

test('a link to an existing page passes by its path, its .md and .html names, and its folder\'s overview or index page', () => {
  const result = check({
    'docs/features/upload.md': '# Upload\n',
    'docs/features/overview.md': '# Features\n',
    'docs/guides/index.md': '# Guides\n',
    'docs/features/lamp.md': '# Lamp\n\n[Upload](/features/upload), [Upload](upload.md), [Upload](upload.html), [Features](/features/), [Guides](../guides/) and [Upload](/features/up%6Coad).\n',
  });
  assert.equal(result.status, 0, result.output);
});

test('a media file, another site and a relative link out of the project pass unread', () => {
  const result = check({
    'docs/features/lamp.md': '# Lamp\n\n![Lamp](/media/lamp.png), [Clip](../public/lamp.mp4), [Site](https://example.com/gone) and [Elsewhere](../../../elsewhere/page.md).\n',
  });
  assert.equal(result.status, 0, result.output);
});

test('a link from the root to a page the wiki serves outside the docs, such as a standard, is held to its page', () => {
  const standard = { 'standards/commits/commits.md': '# Commits\n\n## Size\n', 'docs/index.md': '# Home\n' };
  const passed = check({
    ...standard,
    'docs/features/lamp.md': '# Lamp\n\n[Commits](/standards/commits/commits), [Size](/standards/commits/commits#size), [Rule](../../standards/commits/commits.md) and [Home](/).\n',
  });
  assert.equal(passed.status, 0, passed.output);
  project.remove();
  const refused = check({ ...standard, 'docs/features/lamp.md': '# Lamp\n\n[Gone](/standards/commits/gone) and [Rule](../../standards/commits/gone.md).\n' });
  assert.equal(refused.status, 1);
  assert.match(refused.output, /links \/standards\/commits\/gone, and no page stands at docs\/standards\/commits\/gone or standards\/commits\/gone\./);
  assert.match(refused.output, /links \.\.\/\.\.\/standards\/commits\/gone\.md, and no page stands at standards\/commits\/gone\.md\./);
});

test('a link to a ticket by an id no page carries refuses without an anchor too', () => {
  const result = check({ 'docs/features/lamp.md': '# Lamp\n\nSee [HEAL-999](/tickets/HEAL-999).\n' });
  assert.equal(result.status, 1);
  assert.match(result.output, /links \/tickets\/HEAL-999, and no page of the tickets carries the id HEAL-999/);
});

test('a code span a line break splits is read as code, a link after it is read, and a lone backtick before a blank line opens no span', () => {
  const split = check({ 'docs/features/lamp.md': '# Lamp\n\n- An example, `Feature: [Add A\n  Search Box](/features/gone)`, as written.\n' });
  assert.equal(split.status, 0, split.output);
  project.remove();
  const after = check({ 'docs/features/lamp.md': '# Lamp\n\n- An example, `Feature: [Add A\n  Search Box](/features/gone)` and [Missing](/features/missing).\n' });
  assert.equal(after.status, 1);
  assert.match(after.output, /lamp\.md:4: links \/features\/missing/);
  assert.doesNotMatch(after.output, /features\/gone/);
  project.remove();
  const lone = check({ 'docs/features/lamp.md': '# Lamp\n\nA lone ` backtick.\n\n[Gone](/features/gone) and a `closing one`.\n' });
  assert.equal(lone.status, 1);
  assert.match(lone.output, /lamp\.md:5: links \/features\/gone/);
});

test('a commit that touches no page under the docs or the standards, and not coentrify.json, reads nothing, and a deleted page is read', () => {
  project = new Project().commit({ 'docs/features/lamp.md': '# Lamp\n\n[Gone](/features/gone)\n' }).stage({ 'src/lamp.ts': 'export const lamp = 1;\n' });
  assert.equal(project.run('anchor-check.mjs').status, 0);
  project.remove();
  project = new Project().commit({ 'docs/features/upload.md': '# Upload\n', 'docs/features/lamp.md': '# Lamp\n\n[Upload](/features/upload)\n' });
  project.git('rm', '-q', 'docs/features/upload.md');
  const refused = project.run('anchor-check.mjs');
  assert.equal(refused.status, 1);
  assert.match(refused.output, /links \/features\/upload/);
});

test('a copy of the standards under the docs that git ignores is never read in place of the standards', () => {
  const pages = {
    '.gitignore': 'docs/standards/\n',
    'docs/standards/commits/commits.md': '# Commits\n\n## Old Size\n',
    'docs/standards/commits/gone.md': '# Gone\n',
    'standards/commits/commits.md': '# Commits\n\n## Size\n',
  };
  const passed = check({ ...pages, 'docs/features/lamp.md': '# Lamp\n\n[Size](/standards/commits/commits#size)\n' });
  assert.equal(passed.status, 0, passed.output);
  project.remove();
  const refused = check({ ...pages, 'docs/features/lamp.md': '# Lamp\n\n[Old](/standards/commits/commits#old-size) and [Gone](/standards/commits/gone)\n' });
  assert.equal(refused.status, 1);
  assert.match(refused.output, /#old-size, which names no heading of standards\/commits\/commits\.md/);
  assert.match(refused.output, /links \/standards\/commits\/gone, and no page stands/);
});

const TICKET = 'docs/development/tickets/feat-1.md';
const GOES = 'docs/features/goes.md';
const LINKS = '[The lamp](/features/lamp#bulbs), [its ticket](/tickets/FEAT-1)\n';
const open = () => project.run('anchor-check.mjs');

test('a staged page that links a page git does not track refuses, naming it, and passes once both are staged', () => {
  project = new Project().commit({ 'docs/index.md': '# Shop\n' }).stage({ [GOES]: LINKS });
  project.write('docs/features/lamp.md', '# Lamp\n\n## Bulbs\n').write(TICKET, '---\nid: FEAT-1\n---\n\n# Lamp\n');
  const refused = open();
  assert.equal(refused.status, 1);
  assert.match(refused.output, /goes\.md:1: links \/features\/lamp#bulbs, .*docs\/features\/lamp\.md.*uncommitted.*together/);
  assert.match(refused.output, /goes\.md:1: links \/tickets\/FEAT-1, .*docs\/development\/tickets\/feat-1\.md.*uncommitted.*together/);
  project.git('add', '-A');
  assert.equal(open().status, 0);
});

test('a staged page is held to its target as the commit holds it, an open change aside, both ways', () => {
  project = new Project().commit({ 'docs/features/lamp.md': '# Lamp\n\n## Bulbs\n', [TICKET]: '---\nid: FEAT-1\n---\n\n# Lamp\n' }).stage({ [GOES]: LINKS });
  project.write('docs/features/lamp.md', '# Lamp\n\n## Shades\n');
  assert.equal(open().status, 0, 'the heading leaves in a change that stays open');
  project.stage({ [GOES]: '[The lamp](/features/lamp#bulbs)\n' });
  assert.equal(open().status, 1, 'the heading leaves with the commit');
  project.write('docs/features/lamp.md', '# Lamp\n\n## Bulbs\n');
  assert.equal(open().status, 1, 'the heading comes back in a change that stays open');
});

test('the text a commit takes is read, a later edit of the page aside', () => {
  project = new Project().stage({ [GOES]: '[Gone](/features/gone)\n' });
  project.write(GOES, 'No link\n');
  assert.equal(open().status, 1);
});

test('an open log entry and a page git ignores hold a staged link', () => {
  project = new Project().commit({ '.gitignore': 'docs/made/\n', [LOG]: '# 2026-10-25\n' });
  project.write(LOG, '# 2026-10-25\n\n## 12:57\n').write('docs/made/list.md', '# List\n\n## Open\n').write(GOES, '[Asked](/records/log/2026-10-25#1257), [the list](/made/list#open)\n');
  project.git('add', GOES);
  const result = open();
  assert.equal(result.status, 0, result.output);
});
