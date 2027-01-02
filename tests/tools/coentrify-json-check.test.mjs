// The cases of the Coentrify JSON Check spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const RULE = '# Rule\n\nA rule holds.\n\n## Why\n\nA reason.\n';
const SOURCE = `${RULE}\n## Related\n\n- [Other](other.md)\n`;
const BASE = {
  version: '0.4.9',
  folders: { docs: 'docs', standards: 'standards' },
  modules: { behavior: { rule: 'tracked' } },
};

let project;
afterEach(() => project?.remove());

// A project at a version, its standard as its source holds it once the unlink script has run.
function setUp(settings = BASE) {
  project = new Project(settings);
  project.write('coentrify.json', JSON.stringify(settings));
  project.write('node_modules/coentrify/src/standards/behavior/rule.md', SOURCE);
  return project.commit({ '.gitignore': 'node_modules\n', 'docs/index.md': '# Overview\n', 'standards/behavior/rule.md': RULE });
}

const run = (staged = false) => project.run('coentrify-json-check.mjs', ...(staged ? ['--staged'] : []));

test('a file that names its folders and lists standards on disk passes', () => {
  setUp();
  assert.equal(run().status, 0, run().output);
});

test('a tag with its pages on disk passes', () => {
  setUp({ ...BASE, room: { heavy: ['npm run test:e2e'], whole: ['blender'] }, tags: { component: ['docs/index.md', 'standards/behavior/rule.md'] } });
  assert.equal(run().status, 0, run().output);
});

test('every level of design control and every way to talk passes, per area too', () => {
  const levels = ['direction', 'concept', 'system', 'thing', 'detail'];
  const settings = [...levels.map((designControl) => ({ designControl })), { designControl: { default: 'system', characters: 'detail', 'main menu': 'direction' } }, ...['studio', 'questions', 'stream'].map((talk) => ({ talk }))];
  for (const setting of settings) {
    setUp({ ...BASE, ...setting });
    assert.equal(run().status, 0, JSON.stringify(setting));
    project.remove();
  }
  project = undefined;
});

test('an agency from an earlier version fails with the lines to write in its place', () => {
  const says = {
    manual: /Write "designControl": "thing" in/, guided: /Write "designControl": "thing", "talk": "questions", "push": "automatic" in/,
    streamer: /Write "designControl": "direction", "talk": "stream", "push": "automatic" in/, autonomous: /Write "designControl": "direction", "push": "automatic" in/,
  };
  for (const [agency, line] of Object.entries(says)) {
    setUp({ ...BASE, agency });
    const { status, output } = run();
    assert.equal(status, 1, agency);
    assert.match(output, line);
    project.remove();
  }
  setUp({ ...BASE, agency: 'guided', push: 'review' });
  assert.match(run().output, /"talk": "questions" in/);
});

test('a wikiDomain of lowercase letters, digits and hyphens passes', () => {
  setUp({ ...BASE, wikiDomain: 'lamp-2' });
  assert.equal(run().status, 0, run().output);
});

test('a trunk and promoted branches that git takes as names pass', () => {
  setUp({ ...BASE, trunk: 'dev', promoted: ['acc', 'main', 'release/1'] });
  assert.equal(run().status, 0);
});

test('every value the file does not take fails', () => {
  const cases = [
    { folders: { docs: 'docs', standards: 'standards', wiki: 'wiki' } },
    { modules: { behavior: { rule: 'tracked', gone: 'tracked' } } },
    { modules: { behavior: { rule: 'draft' } } },
    { healing: 'sometimes' },
    { update: 'daily' },
    { push: 'always' },
    { designControl: 'wild' },
    { designControl: { characters: 'detail' } },
    { designControl: { default: 'system', characters: 'all' } },
    { designControl: ['system'] },
    { talk: 'loud' },
    { talk: 'desk' },
    { visibility: 'internal' },
    { checks: { 'writing-check': 'on' } },
    { imageCapKb: -1 },
    { tags: ['component'] },
    { tags: { component: 'docs/index.md' } },
    { tags: { 'My Tag': ['docs/index.md'] } },
    { tags: { component: ['docs/missing.md'] } },
    { room: [] },
    { room: {} },
    { room: { heavy: 'godot' } },
    { room: { heavy: [''] } },
    { room: { large: ['godot'] } },
    { builders: 0 },
    { builders: 2.5 },
    { wikiDomain: 'My Wiki' },
    { trunk: 'two words' },
    { trunk: '' },
    { promoted: 'main' },
    { promoted: ['acc', 'a..b'] },
  ];
  for (const change of cases) {
    setUp({ ...BASE, ...change });
    assert.equal(run().status, 1, JSON.stringify(change));
    project.remove();
  }
  project = undefined;
});

test('a check that names no base script of the package fails', () => {
  setUp({ ...BASE, checks: { 'spell-check': 'tracked', 'writing-check': 'tracked' } });
  const result = run();
  assert.equal(result.status, 1);
  assert.match(result.output, /spell-check names no base script/);
  assert.doesNotMatch(result.output, /writing-check/);
});

test('filing without contributor fails', () => {
  setUp({ ...BASE, filing: 'review' });
  assert.equal(run().status, 1);
});

test('a library with a source and a filing passes, and one without a source fails', () => {
  setUp({ ...BASE, libraries: { charts: { source: 'https://example.com/charts', filing: 'review' } } });
  assert.equal(run().status, 0);
  project.remove();
  setUp({ ...BASE, libraries: { charts: { filing: 'review' } } });
  assert.equal(run().status, 1);
});

test('a module with a source of its own passes', () => {
  setUp({ ...BASE, modules: { behavior: { source: 'https://example.com/standards', rule: 'tracked' } } });
  assert.equal(run().status, 0);
});

test('a hand edit of a tracked standard refuses, and passes once its state is customized', () => {
  setUp().stage({ 'standards/behavior/rule.md': `${RULE}\nA line of the project's own.\n` });
  const refused = run(true);
  assert.equal(refused.status, 1);
  assert.match(refused.output, /rule\.md is tracked and changed by hand/);
  project.stage({ 'coentrify.json': JSON.stringify({ ...BASE, modules: { behavior: { rule: 'customized' } } }) });
  assert.equal(run(true).status, 0);
});

test('a hand edit passes with a changed version, as an update does', () => {
  setUp().stage({ 'standards/behavior/rule.md': `${RULE}\nNew text.\n`, 'coentrify.json': JSON.stringify({ ...BASE, version: '0.5.0' }) });
  assert.equal(run(true).status, 0);
});

test('a hand edit passes in a commit that adopts a standard', () => {
  setUp().stage({
    'standards/behavior/rule.md': `${RULE}\nNew text.\n`,
    'standards/behavior/other.md': RULE,
    'coentrify.json': JSON.stringify({ ...BASE, modules: { behavior: { rule: 'tracked', other: 'tracked' } } }),
  });
  assert.equal(run(true).status, 0);
});

test('a change to coentrify.json that adopts nothing lets no hand edit through', () => {
  setUp().stage({ 'standards/behavior/rule.md': `${RULE}\nNew text.\n`, 'coentrify.json': JSON.stringify({ ...BASE, healing: 'review' }) });
  assert.equal(run(true).status, 1);
});

test('a customized standard turns tracked when it matches its source apart from the removed links, and not with a line of its own', () => {
  setUp({ ...BASE, modules: { behavior: { rule: 'customized' } } }).commit({ 'standards/behavior/rule.md': `${RULE}\nA line of the project's own.\n` });
  project.stage({ 'standards/behavior/rule.md': RULE, 'coentrify.json': JSON.stringify(BASE) });
  assert.equal(run(true).status, 0, run(true).output);
  project.stage({ 'standards/behavior/rule.md': `${RULE}\nA line of the project's own, still.\n` });
  assert.equal(run(true).status, 1);
});

test('the staged check on a commit that touches neither coentrify.json, the package files nor the standards reads nothing, and a plain run reads the file', () => {
  setUp({ ...BASE, push: 'sometimes' }).stage({ 'src/rule.ts': 'export const rule = 1;\n' });
  assert.equal(run(true).status, 0, run(true).output);
  assert.equal(run().status, 1);
  project.stage({ 'package.json': '{}\n' });
  assert.equal(run(true).status, 1);
});

test("a known record and one of the project's own on disk pass, and an unknown one fails with the known names", () => {
  setUp({ ...BASE, records: ['log', 'quality', 'lessons', 'recipes'] });
  assert.match(run().output, /records lists recipes/);
  project.write('docs/records/recipes.md', '# Recipes\n');
  assert.equal(run().status, 0, run().output);
  project.remove();
  setUp({ ...BASE, records: ['helaing-log'] });
  assert.equal(run().status, 1);
  assert.match(run().output, /The known ones are log, .*quality/);
});

test('a .claude/settings.json hook wrapped in npm run refuses, and direct node or run-hooks passes', () => {
  const settings = (command) => JSON.stringify({ hooks: { PreToolUse: [{ matcher: 'Bash', hooks: [{ type: 'command', command }] }] } });
  setUp();
  project.stage({ '.claude/settings.json': settings('npm run --silent hooks:commit-gate') });
  const refused = run(true);
  assert.equal(refused.status, 1);
  assert.match(refused.output, /PreToolUse.*run-hooks\.mjs/);
  project.stage({ '.claude/settings.json': settings('node node_modules/coentrify/src/tools/scripts/run-hooks.mjs commit-gate.mjs wait-gate.mjs') });
  assert.equal(run(true).status, 0, run(true).output);
});
