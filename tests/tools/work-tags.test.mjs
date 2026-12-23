// The cases of the Work Tags spec, run against the base script by hand, as a Claude Code hook and as a commit step.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const SCRIPT = 'work-tags.mjs';
const TICKET = 'docs/development/epics/menu/button.md';
const PAGE = `# Work Names Its Standards

| Tag | Kind | The set |
| --- | --- | --- |
| \`component\` | A UI component | [Components First](../ui/components-first.md), [Accessible](../ui/accessible.md) |
| \`form\` | A form | [Accessible](../ui/accessible.md), [Submit](../ui/submit.md) |
| \`asset\` | A game asset | Asset Layers |
`;

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const ticket = (fields) => `---\nid: FEAT-12\n${fields}\n---\n\n# Add The Save Button\n`;

function setUp({ fields = 'tags: component', settings = {} } = {}) {
  project = new Project({ workflow: 'tickets', folders: { docs: 'docs', standards: 'standards' }, ...settings });
  project.commit({
    'standards/behavior/work-names-its-standards.md': PAGE,
    'standards/ui/components-first.md': '# Components First\n',
    'standards/ui/accessible.md': '# Accessible\n',
    'standards/ui/submit.md': '# Submit\n',
    'standards/code/parse.md': '# Parse\n',
    'docs/design-system.md': '# Design System\n',
    [TICKET]: ticket(fields),
  });
  return project;
}

const said = (result) => (result.output === '' ? '' : JSON.parse(result.output).hookSpecificOutput.additionalContext);
const read = (path = TICKET) => project.hook(SCRIPT, JSON.stringify({ hook_event_name: 'PostToolUse', tool_name: 'Read', cwd: project.root, tool_input: { file_path: join(project.root, path) } }), 'hook');
const bash = (command) => project.hook(SCRIPT, JSON.stringify({ hook_event_name: 'PostToolUse', tool_name: 'Bash', cwd: project.root, tool_input: { command } }), 'hook');

test('tags print their standards, each once, and a standard goes by its own file name', () => {
  setUp();
  const result = project.run(SCRIPT, 'component', 'form', 'parse');
  assert.equal(result.status, 0, result.output);
  assert.deepEqual(result.output.trim().split('\n'), ['standards/ui/components-first.md', 'standards/ui/accessible.md', 'standards/ui/submit.md', 'standards/code/parse.md']);
});

test('no tag lists every tag with its set', () => {
  setUp({ settings: { tags: { menu: ['docs/design-system.md'] } } });
  const { status, output } = project.run(SCRIPT);
  assert.equal(status, 0);
  assert.match(output, /^component: standards\/ui\/components-first\.md, standards\/ui\/accessible\.md$/m);
  assert.match(output, /^asset: -$/m);
  assert.match(output, /^menu: docs\/design-system\.md$/m);
});

test('an unknown tag refuses and names the known ones', () => {
  setUp();
  const result = project.run(SCRIPT, 'buton');
  assert.equal(result.status, 1);
  assert.match(result.output, /buton.*component, form, asset/s);
});

test('a project adds to a set and makes sets of its own', () => {
  setUp({ settings: { tags: { component: ['docs/design-system.md'], menu: ['standards/ui/submit.md'] } } });
  assert.deepEqual(project.run(SCRIPT, 'component', 'menu').output.trim().split('\n'), [
    'standards/ui/components-first.md',
    'standards/ui/accessible.md',
    'docs/design-system.md',
    'standards/ui/submit.md',
  ]);
});

test('reading a tagged ticket names its standards, by the Read tool and by a command', () => {
  setUp({ fields: 'tags: [component, parse]' });
  for (const result of [read(), bash(`cat ${TICKET}`), bash(`cd ${project.root} && sed -n '1,40p' "${TICKET}" | head`)]) {
    assert.equal(result.status, 0);
    assert.match(said(result), /FEAT-12.*standards\/ui\/components-first\.md, standards\/ui\/accessible\.md, standards\/code\/parse\.md/s);
  }
});

test('a ticket with its go and no tags is named, and one without a go is not', () => {
  setUp({ fields: 'go: 2026-10-23#1405' });
  assert.match(said(read()), /FEAT-12 names no tags.*component, form, asset/s);
  project.remove();
  setUp({ fields: 'priority: high' });
  assert.equal(read().output, '');
  project.remove();
  setUp({ fields: 'go: 2026-10-23#1405\ntags: none' });
  assert.equal(read().output, '');
});

test('an unknown tag on a ticket that is read is named', () => {
  setUp({ fields: 'tags: buton' });
  assert.match(said(read()), /buton/);
});

test('a page that is no ticket, an archived ticket and a command that reads nothing print nothing', () => {
  setUp();
  project.commit({ 'docs/page.md': '---\ntags: component\n---\n', 'docs/development/archive/feat-12-button.md': ticket('tags: component') });
  assert.equal(read('docs/page.md').output, '');
  assert.equal(read('docs/development/archive/feat-12-button.md').output, '');
  assert.equal(bash(`git add ${TICKET}`).output, '');
  assert.equal(bash('cat missing.md').output, '');
  assert.equal(project.hook(SCRIPT, '', 'hook').output, '');
});

test('a ticket read from a worktree is answered by the worktree\'s own files', () => {
  setUp();
  project.git('worktree', 'add', '-q', 'trees/one', '-b', 'one');
  const root = join(project.root, 'trees/one');
  const result = project.hook(SCRIPT, JSON.stringify({ hook_event_name: 'PostToolUse', tool_name: 'Read', cwd: root, tool_input: { file_path: join(root, TICKET) } }), 'hook');
  assert.match(said(result), /standards\/ui\/components-first\.md/);
});

test('a commit refuses a ticket with an unknown tag, and passes a known one and an untagged one', () => {
  setUp();
  project.stage({ [TICKET]: ticket('tags: component, buton') });
  const refused = project.run(SCRIPT, '--staged');
  assert.equal(refused.status, 1);
  assert.match(refused.output, /button\.md.*buton.*component, form, asset/s);
  project.stage({ [TICKET]: ticket('tags: component, form') });
  assert.equal(project.run(SCRIPT, '--staged').status, 0);
  project.stage({ [TICKET]: ticket('priority: low') });
  assert.equal(project.run(SCRIPT, '--staged').status, 0);
});

test('a project without the page and without sets prints nothing on a read and passes a commit', () => {
  project = new Project({ workflow: 'tickets' });
  project.stage({ [TICKET]: ticket('tags: component') });
  assert.equal(read().output, '');
  assert.equal(project.run(SCRIPT, '--staged').status, 0);
});

test('a Game and a Lore ticket are read and held like any other kind', () => {
  setUp();
  for (const id of ['GAME-4', 'LORE-7']) {
    project.commit({ [TICKET]: ticket('tags: component').replace('FEAT-12', id) });
    assert.match(said(read()), new RegExp(`${id}.*standards/ui/components-first\\.md`), id);
    project.stage({ [TICKET]: ticket('tags: buton').replace('FEAT-12', id) });
    assert.equal(project.run(SCRIPT, '--staged').status, 1, id);
  }
});

test('an epic and a story get no line', () => {
  setUp();
  for (const id of ['EPIC-1', 'STORY-2']) {
    project.commit({ [TICKET]: ticket('tags: component\ngo: 2026-10-23#1405').replace('FEAT-12', id) });
    assert.equal(read().output, '', id);
  }
});
