// The cases of the Kind Check spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { Project } from './project.mjs';

const FOLDER = 'docs/development/tickets';
const CLOCK = `${FOLDER}/feat-9-a-clock.md`;
const SYSTEM = `${FOLDER}/docs-4-the-system-of-dials.md`;
const PAGE = 'docs/design/dials.md';

let project;
beforeEach(() => {
  project = new Project({ workflow: 'tickets' }).commit({ 'docs/design/harbor-dial.md': '# Harbor Dial\n' });
});
afterEach(() => project.remove());

const ticket = ({ id = 'FEAT-9', kind, system, go = '2026-01-01#1200', waits = '`-`' } = {}) =>
  ['---', `id: ${id}`, ...(kind ? [`kind: ${kind}`] : []), ...(system ? [`system: ${system}`] : []), ...(go ? [`go: ${go}`] : []), '---', '', '# A Clock', '', '## Depends On', '', waits, '', '## Source', '', '- DOCS-4 is named here too', ''].join('\n');
const page = (example = '[Harbor Dial](harbor-dial.md)') => `---\nkind: dial\n${example ? `example: ${example}\n` : ''}---\n\n# Dials\n`;
const check = (files) => project.stage(files).run('kind-check.mjs');

test('the go of a ticket whose kind nothing knows refuses, naming the kind and both ways on', () => {
  const result = check({ [CLOCK]: ticket({ kind: 'dial' }) });
  assert.equal(result.status, 1);
  assert.match(result.output, /FEAT-9.*dial.*accepted example.*system: dial.*Take It Apart Down To The Base/s);
});

test('a kind with an accepted example passes, and one whose page names none or a dead one refuses', () => {
  assert.equal(check({ [PAGE]: page(), [CLOCK]: ticket({ kind: 'dial' }) }).status, 0);
  assert.equal(check({ [PAGE]: page('') }).status, 1);
  assert.equal(check({ [PAGE]: page('[Dial](no-dial.md)') }).status, 1);
});

test('a kind whose system is made by a ticket under Depends On passes', () => {
  const system = ticket({ id: 'DOCS-4', system: 'dial', go: '' });
  assert.equal(check({ [SYSTEM]: system, [CLOCK]: ticket({ kind: 'dial', waits: '- [DOCS-4](docs-4-the-system-of-dials.md)' }) }).status, 0);
  assert.equal(check({ [CLOCK]: ticket({ kind: 'dial' }) }).status, 1, 'named outside Depends On alone');
  assert.equal(check({ [SYSTEM]: ticket({ id: 'DOCS-4', system: 'hand', go: '' }), [CLOCK]: ticket({ kind: 'dial', waits: '- DOCS-4' }) }).status, 1, 'the system of another kind');
});

test('a system finished with no accepted example to show refuses still', () => {
  project.commit({ 'docs/development/archive/docs-4-the-system-of-dials.md': ticket({ id: 'DOCS-4', system: 'dial' }) });
  assert.equal(check({ [CLOCK]: ticket({ kind: 'dial', waits: '- DOCS-4' }) }).status, 1);
});

test('each of several kinds is asked for', () => {
  const result = check({ [PAGE]: page(), [CLOCK]: ticket({ kind: 'dial, case' }) });
  assert.equal(result.status, 1);
  assert.match(result.output, /case/);
  assert.doesNotMatch(result.output, /system: dial/);
});

test('a feature with no kind refuses at its go, and none, a system and another type pass', () => {
  assert.match(check({ [CLOCK]: ticket() }).output, /FEAT-9.*kind: none/s);
  for (const fine of [{ kind: 'none' }, { system: 'dial' }, { id: 'BUG-9' }, { go: '' }]) {
    assert.equal(check({ [CLOCK]: ticket(fine) }).status, 0, JSON.stringify(fine));
  }
  assert.equal(check({ [CLOCK]: ticket({ id: 'BUG-9', kind: 'dial' }) }).status, 1);
});

test('a ticket that had its go before is left alone, also when it moves', () => {
  project.commit({ [CLOCK]: ticket({ kind: 'dial' }) });
  assert.equal(check({ [CLOCK]: `${ticket({ kind: 'dial' })}\n- more\n` }).status, 0);
  project.git('mv', CLOCK, `${FOLDER}/feat-9-the-clock.md`);
  assert.equal(project.run('kind-check.mjs').status, 0);
});

test('the archive and a project on another workflow pass', () => {
  assert.equal(check({ 'docs/development/archive/feat-9.md': ticket({ kind: 'dial' }) }).status, 0);
  project.write('coentrify.json', '{ "workflow": "simple" }');
  assert.equal(check({ [CLOCK]: ticket({ kind: 'dial' }) }).status, 0);
});

test('by hand it lists each kind with its example, or what it still lacks', () => {
  project.commit({ [PAGE]: page(), 'docs/design/cases.md': '---\nkind: case\n---\n\n# Cases\n', [SYSTEM]: ticket({ id: 'DOCS-4', system: 'hand', go: '' }) });
  const { status, output } = project.run('kind-check.mjs', '--list');
  assert.equal(status, 0, output);
  assert.match(output, /dial: docs\/design\/harbor-dial\.md/);
  assert.match(output, /case: no accepted example/);
  assert.match(output, /hand: made by DOCS-4/);
});
