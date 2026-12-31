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

const SECOND = `${FOLDER}/docs-5-dials-again.md`;

test('a second ticket for the system of one kind refuses, and names the first', () => {
  project.commit({ [SYSTEM]: ticket({ id: 'DOCS-4', system: 'dial' }) });
  const result = check({ [SECOND]: ticket({ id: 'DOCS-5', system: 'dial' }) });
  assert.equal(result.status, 1);
  assert.match(result.output, /DOCS-5.*dial.*DOCS-4.*One Line Per Kind/s);
  assert.equal(check({ [SECOND]: ticket({ id: 'DOCS-5', system: 'hand' }) }).status, 0, 'another kind');
});

test('the steps of one system pass, each waiting on the one before it', () => {
  project.commit({ [SYSTEM]: ticket({ id: 'DOCS-4', system: 'dial' }), [SECOND]: ticket({ id: 'DOCS-5', system: 'dial', go: '', waits: '- DOCS-4' }) });
  assert.equal(check({ [`${FOLDER}/docs-6.md`]: ticket({ id: 'DOCS-6', system: 'dial', waits: '- DOCS-5' }) }).status, 0);
});

test('the list names what is asked of a kind and not made yet', () => {
  project.commit({ [PAGE]: page(), [CLOCK]: ticket({ kind: 'dial' }), 'docs/development/archive/feat-8.md': ticket({ id: 'FEAT-8', kind: 'dial' }) });
  assert.match(project.run('kind-check.mjs', '--list').output, /^dial: \S+harbor-dial\.md, asked for: FEAT-9 A Clock$/m);
});

const DESIGN = 'docs/design/settings.md';
const ROW = `${FOLDER}/feat-9-a-row-in-the-settings.md`;
const screen = ({ id = 'FEAT-9', tags = 'component, screen', system, waits = '`-`', design = '`-`', source = '`-`' } = {}) =>
  ['---', `id: ${id}`, 'kind: none', `tags: ${tags}`, ...(system ? [`system: ${system}`] : []), 'go: 2026-01-01#1200', '---', '', '# A Row', '', '## Solution', '', design, '', '## Depends On', '', waits, '', '## Source', '', source, ''].join('\n');

test('a ticket on a screen refuses at its go with no page of the design linked, and names both ways on', () => {
  project.commit({ [DESIGN]: '# Settings\n', 'docs/records/log/2026-01-01.md': '# Log\n' });
  const result = check({ [ROW]: screen() });
  assert.equal(result.status, 1);
  assert.match(result.output, /FEAT-9.*screen.*links no page.*Depends On.*Adding To A Thing/s);
  for (const design of ['- [Log](/records/log/2026-01-01)', '- [Gone](/design/gone)', '- [A clock](feat-9-a-row-in-the-settings.md)', '- [Out](https://example.com/design/settings)']) {
    assert.equal(check({ [ROW]: screen({ design }) }).status, 1, design);
  }
  assert.equal(check({ [ROW]: screen({ source: '- [Settings](/design/settings)' }) }).status, 1, 'named as a source alone');
});

test('a ticket on a screen passes with the page linked, from the root, from the ticket, by a folder or at a heading', () => {
  project.commit({ [DESIGN]: '# Settings\n', 'docs/design/shop/overview.md': '# Shop\n' });
  for (const design of ['- [Settings](/design/settings)', '- [Settings](../../design/settings.md#rows)', '- [Shop](/design/shop/)']) {
    assert.equal(check({ [ROW]: screen({ design }) }).status, 0, design);
  }
});

test('a ticket on a screen passes while it waits on the ticket that works the screen out', () => {
  const plan = (id) => ({ [`${FOLDER}/${id.toLowerCase()}-the-settings.md`]: screen({ id }).replace(/^go:.*\n/m, '') });
  for (const id of ['DOCS-4', 'SPIKE-4', 'GAME-4', 'LORE-4']) {
    assert.equal(check({ ...plan(id), [ROW]: screen({ waits: `- ${id}` }) }).status, 0, id);
  }
  assert.equal(check({ [ROW]: screen({ waits: '- DOCS-5' }) }).status, 1, 'a ticket nobody filed');
  assert.equal(check({ ...plan('FEAT-8'), [ROW]: screen({ waits: '- FEAT-8' }) }).status, 1, 'another addition to it');
});

test('only what builds on a screen is asked for its page', () => {
  for (const fine of [{ tags: 'component' }, { id: 'BUG-9' }, { id: 'DOCS-9' }, { id: 'GAME-9' }, { system: 'screen' }]) {
    assert.equal(check({ [ROW]: screen(fine) }).status, 0, JSON.stringify(fine));
  }
});
