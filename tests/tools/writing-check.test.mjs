// The cases of the Writing Check spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => project?.remove());

function check(older, staged) {
  project = new Project().commit(older).stage(staged);
  return project.run('writing-check.mjs');
}

test('a link whose text opens with a pointing word refuses, naming the page, the line and the text', () => {
  const result = check({}, { 'docs/features/lamp.md': '# Lamp\n\nThe lamp takes [its bulb](/parts/bulbs).\n' });
  assert.equal(result.status, 1);
  assert.match(result.output, /docs\/features\/lamp\.md:3/);
  assert.match(result.output, /"its bulb"/);
});

test('a link that names its target, a link in code and an untouched older line pass', () => {
  const result = check(
    { 'docs/features/lamp.md': '# Lamp\n\nThe lamp takes [its bulb](/parts/bulbs).\n' },
    { 'docs/features/lamp.md': '# Lamp\n\nThe lamp takes [its bulb](/parts/bulbs).\n\nA lamp takes [Bulbs](/parts/bulbs) and `[its bulb](/parts/bulbs)`.\n' },
  );
  assert.equal(result.status, 0, result.output);
});

test('an item that opens with a personal pronoun refuses, and one that names its thing passes', () => {
  const refused = check({}, { 'docs/design/cars/config.md': '# Config\n\n- Its points are grouped in four.\n' });
  assert.equal(refused.status, 1);
  assert.match(refused.output, /"Its"/);
  project.remove();
  const passed = check({}, { 'docs/design/cars/config.md': "# Config\n\n- A config's points are grouped in four.\n" });
  assert.equal(passed.status, 0, passed.output);
});

test('an older line that opens with It passes', () => {
  const result = check(
    { 'docs/features/lamp.md': '# Lamp\n\nIt glows.\n' },
    { 'docs/features/lamp.md': '# Lamp\n\nIt glows.\n\nA lamp hangs.\n' },
  );
  assert.equal(result.status, 0, result.output);
});

test('a third item with one label refuses, two pass, and an older list with no added line passes', () => {
  const refused = check(
    { 'docs/features/plans.md': '# Plans\n\n- Billing: monthly\n- Billing: yearly\n' },
    { 'docs/features/plans.md': '# Plans\n\n- Billing: monthly\n- Billing: yearly\n- Billing: lifetime\n' },
  );
  assert.equal(refused.status, 1);
  assert.match(refused.output, /"Billing:"/);
  project.remove();
  const two = check({}, { 'docs/features/plans.md': '# Plans\n\n- Billing: monthly\n- Billing: yearly\n' });
  assert.equal(two.status, 0, two.output);
  project.remove();
  const older = check(
    { 'docs/features/plans.md': '# Plans\n\n- Billing: monthly\n- Billing: yearly\n- Billing: lifetime\n' },
    { 'docs/features/plans.md': '# Plans\n\n- Billing: monthly\n- Billing: yearly\n- Billing: lifetime\n\nA plan renews.\n' },
  );
  assert.equal(older.status, 0, older.output);
});

test('a word of the work refuses on a feature doc and passes in the development docs, in code and in an address', () => {
  const refused = check({}, { 'docs/features/lamp.md': '# Lamp\n\nThe prototype tried this in a mockup.\n' });
  assert.equal(refused.status, 1);
  assert.match(refused.output, /"prototype"/);
  project.remove();
  const passed = check({}, {
    'docs/development/phases/prototype.md': '# Prototype\n\nThe prototype tried this in a mockup.\n',
    'docs/features/lamp.md': '# Lamp\n\nA lamp glows, as `prototype` and [Lamps](/development/prototype) show.\n',
  });
  assert.equal(passed.status, 0, passed.output);
});

test('an idea marked not decided refuses on a feature doc and passes on a page of the ideas', () => {
  const refused = check({}, { 'docs/features/lamp.md': '# Lamp\n\nIdeas, not decided:\n' });
  assert.equal(refused.status, 1);
  assert.match(refused.output, /"not decided"/);
  project.remove();
  const passed = check({}, { 'docs/ideas/lamps.md': '# Lamps\n\nIdeas, not decided:\n' });
  assert.equal(passed.status, 0, passed.output);
});

test('a word that leans on an earlier state refuses on a design page and passes in a record', () => {
  const refused = check({}, { 'docs/design/cars/overview.md': '# Cars\n\nThe car no longer has a spoiler.\n' });
  assert.equal(refused.status, 1);
  assert.match(refused.output, /"no longer"/);
  project.remove();
  const passed = check({}, { 'docs/records/log/2026-12-02.md': '# 2026-12-02\n\nThe car no longer has a spoiler.\n' });
  assert.equal(passed.status, 0, passed.output);
});

test('a standards folder inside the docs stays out of the knowledge pages\' rules, and the pronoun rule holds there', () => {
  project = new Project({ folders: { docs: 'docs', standards: 'docs/standards' } }).commit({}).stage({
    'docs/standards/gamedev/phases.md': '# Phases\n\nThe demo follows the prototype.\n',
  });
  assert.equal(project.run('writing-check.mjs').status, 0, project.run('writing-check.mjs').output);
  project.remove();
  project = new Project({ folders: { docs: 'docs', standards: 'docs/standards' } }).commit({}).stage({
    'docs/features/phases.md': '# Phases\n\nThe demo follows the prototype.\n',
  });
  assert.equal(project.run('writing-check.mjs').status, 1);
  project.remove();
  project = new Project({ folders: { docs: 'docs', standards: 'docs/standards' } }).commit({}).stage({
    'docs/standards/gamedev/phases.md': '# Phases\n\n- It opens with the concept.\n',
  });
  assert.equal(project.run('writing-check.mjs').status, 1);
});

test('a line that only changes a link\'s address passes, an older line that opens with It included, and a reworded one refuses', () => {
  const ticket = 'docs/development/features/feat-1-lamp.md';
  const repointed = check(
    { [ticket]: '# Lamp\n\nIt glows under the [Lamp](/old/lamp).\n' },
    { [ticket]: '# Lamp\n\nIt glows under the [Lamp](/features/lamp).\n' },
  );
  assert.equal(repointed.status, 0, repointed.output);
  project.remove();
  const reworded = check(
    { [ticket]: '# Lamp\n\nIt glows under the [Lamp](/old/lamp).\n' },
    { [ticket]: '# Lamp\n\nIt shines under the [Lamp](/features/lamp).\n' },
  );
  assert.equal(reworded.status, 1);
});

test("a filed draft's link whose text opens with Its passes, and the same link in a draft that waits refuses", () => {
  const ticket = 'docs/development/features/feat-1-lamp.md';
  const filed = check({}, { [ticket]: '# Lamp\n\n### Issue For Coentrify\n\nFiled: [Its glow holds](https://example.com/issues/1)\n' });
  assert.equal(filed.status, 0, filed.output);
  project.remove();
  const waiting = check({}, { [ticket]: "# Lamp\n\n### Issue For Coentrify\n\nWaits for the director's look: [Its glow holds](https://example.com/issues/1)\n" });
  assert.equal(waiting.status, 1);
});

const PHASES = {
  'docs/development/phases/alpha.md': '# Alpha\n',
  'docs/development/phases/pre-alpha.md': '# Pre-Alpha\n',
  'docs/development/phases/release.md': '# Release\n',
  'docs/development/phases/overview.md': '# Phases\n',
};

test("a knowledge page that names one of the project's phases refuses, naming the phase and the fix", () => {
  const result = check(PHASES, { 'docs/features/shop.md': '# Shop\n\nThe prices are settled in Alpha.\n' });
  assert.equal(result.status, 1);
  assert.match(result.output, /names the phase Alpha\. State the product alone/);
  project.remove();
  const whole = check(PHASES, { 'docs/features/shop.md': '# Shop\n\nThe prices are settled in Pre-Alpha.\n' });
  assert.match(whole.output, /names the phase Pre-Alpha\./);
  project.remove();
  const linked = check(PHASES, { 'docs/features/shop.md': '# Shop\n\nThe prices wait for [the next step](/development/phases/alpha).\n' });
  assert.equal(linked.status, 1);
  assert.match(linked.output, /links the phase Alpha/);
});

test('a phase named on a development page or a standard passes, and so does an older line', () => {
  project = new Project({ folders: { docs: 'docs', standards: 'docs/standards' } }).commit(PHASES).stage({
    'docs/development/stories/story-1-shop.md': '# Shop\n\nThe prices are settled in Alpha.\n',
    'docs/standards/gamedev/phases.md': '# Phases\n\nThe prices are settled in Alpha.\n',
  });
  const result = project.run('writing-check.mjs');
  assert.equal(result.status, 0, result.output);
  project.remove();
  const older = check(
    { ...PHASES, 'docs/features/shop.md': '# Shop\n\nThe prices are settled in Alpha.\n' },
    { 'docs/features/shop.md': '# Shop\n\nThe prices are settled in Alpha.\n\nA price shows on every item.\n' },
  );
  assert.equal(older.status, 0, older.output);
});

test("a page's own title, another page's link and the everyday word pass", () => {
  const result = check(PHASES, {
    'docs/features/release.md': '# Release\n\nThe player can release the button, as [Release\nChecklist](/features/checklist) and [Release Notes](/features/notes) say.\n',
  });
  assert.equal(result.status, 0, result.output);
});

test('a file path on a knowledge page refuses, in code or prose, naming the path and the standard', () => {
  const coded = check({}, { 'docs/design/style.md': '# Style\n\nThe palette comes from `assets/palette.gpl`.\n' });
  assert.equal(coded.status, 1);
  assert.match(coded.output, /style\.md:3: a knowledge page names the file path "assets\/palette\.gpl"\. Keep what the thing does on the page/);
  assert.match(coded.output, /\(Docs Describe Behavior, Not Wiring\)/);
  project.remove();
  const bare = check({}, { 'docs/content/characters/bram.md': '# Bram\n\n- Model: /models/bram.glb\n' });
  assert.equal(bare.status, 1);
  assert.match(bare.output, /names the file path "\/models\/bram\.glb"/);
});

test('a command on a knowledge page refuses: a flag, a runner and a shell block', () => {
  const flagged = check({}, { 'docs/design/style.md': '# Style\n\nThe sheet is baked with `blender --background`.\n' });
  assert.equal(flagged.status, 1);
  assert.match(flagged.output, /holds the command "blender --background"/);
  project.remove();
  const runner = check({}, { 'docs/design/style.md': '# Style\n\nThe cars build with `npm run build:cars`.\n' });
  assert.match(runner.output, /holds the command "npm run build:cars"/);
  project.remove();
  const block = check({}, { 'docs/design/style.md': '# Style\n\n```bash\nmake cars\n```\n' });
  assert.equal(block.status, 1);
  assert.match(block.output, /style\.md:3: a knowledge page holds a bash block/);
});

test('a link, an embed, a video tag, a web address, a name without a slash, a workspace page and an older line pass', () => {
  const result = check(
    { 'docs/design/old.md': '# Old\n\nBuilt by `scripts/make.py`.\n' },
    {
      'docs/design/old.md': '# Old\n\nBuilt by `scripts/make.py`.\n\nA car is drawn in the style.\n',
      'docs/design/cars/overview.md': '# Cars\n\nA car takes the [Style](../style.md) and its `style.md`, as ![A car](/media/car.png), <video src="/media/car.mp4"></video> and https://example.com/a.html show, in `ui`.\n\n```json\n{ "a": 1 }\n```\n',
      'docs/workspace/assets.md': '# Assets\n\nRun `blender --background --python scripts/make.py`.\n\n```bash\nnpm run build:cars\n```\n',
    },
  );
  assert.equal(result.status, 0, result.output);
});

test('a pointing link inside a code span a line break splits passes as code', () => {
  const result = check({}, { 'docs/features/lamp.md': '# Lamp\n\n- An example, `The lamp takes\n  [its bulb](/parts/bulbs)`, as written.\n' });
  assert.equal(result.status, 0, result.output);
});

test('a commit that touches no page under the docs reads nothing', () => {
  const result = check({ 'docs/features/lamp.md': '# Lamp\n' }, { 'src/lamp.ts': 'export const lamp = 1;\n' });
  assert.equal(result.status, 0, result.output);
});

test('with --worktree, an added line and an untracked page refuse unstaged, an older line passes, and the index stays empty', () => {
  project = new Project()
    .commit({ 'docs/features/lamp.md': '# Lamp\n\nIt glows.\n' })
    .write('docs/features/lamp.md', '# Lamp\n\nIt glows.\n\nIts shade is green.\n')
    .write('docs/features/shade.md', '# Shade\n\nThey fold.\n');
  const result = project.run('writing-check.mjs', '--worktree');
  assert.equal(result.status, 1);
  assert.match(result.output, /lamp\.md:5/);
  assert.match(result.output, /shade\.md:3/);
  assert.doesNotMatch(result.output, /lamp\.md:3/);
  assert.equal(project.git('diff', '--cached', '--name-only'), '');
  assert.equal(project.git('status', '--porcelain', '--', 'docs/features/shade.md'), '?? docs/features/shade.md\n');
});

test('with --worktree and paths, a page outside the paths stays unread', () => {
  project = new Project()
    .commit({ 'docs/features/lamp.md': '# Lamp\n' })
    .write('docs/features/lamp.md', '# Lamp\n\nA lamp glows.\n')
    .write('docs/features/shade.md', '# Shade\n\nThey fold.\n');
  const result = project.run('writing-check.mjs', '--worktree', 'docs/features/lamp.md');
  assert.equal(result.status, 0, result.output);
});

test("a name that shares a word with a phase passes, and the phase beside it refuses", () => {
  const shop = (line) => {
    const result = check({ ...PHASES, 'docs/content/robots/alpha-unit.md': '# Old Alpha\n\n- Also called: Uncle Alpha, Bolt\n' }, { 'docs/features/shop.md': `# Shop\n\n${line}\n` });
    project.remove();
    return result;
  };
  for (const line of ['The shop is run by the Alpha Unit.', 'Alpha Unit runs the shop.', 'Visitors meet the Robot Alpha here.', '## The Shop Of Old Alpha', '## A Word With Uncle Alpha']) {
    const result = shop(line);
    assert.equal(result.status, 0, `${line}\n${result.output}`);
  }
  for (const line of ['In Alpha, the shop opens.', 'The Alpha Unit works here until Alpha ends.', '## The Shop In Alpha', 'The shop opens in Alpha.', 'The shop opens between Alpha Release dates.']) {
    const result = shop(line);
    assert.equal(result.status, 1, line);
    assert.match(result.output, /A name that shares the word is linked to its page/);
  }
  project = new Project();
});

test('a total of the page\'s own rows warns on an added line, and never refuses', () => {
  const row = (index) => `| case ${index} | ${index <= 12 ? 'goes' : 'stays'} |`;
  const table = ['| Case | Verdict |', '| --- | --- |', ...Array.from({ length: 30 }, (_, index) => row(index + 1))].join('\n');
  const page = 'docs/development/cases.md';
  const checked = (text) => {
    project?.remove();
    project = new Project().commit({ [page]: `# Cases\n\n${table}\n` }).stage({ [page]: `# Cases\n\n${text}\n\n${table}\n` });
    return project.run('writing-check.mjs');
  };
  for (const text of ['The table holds 30 cases.', 'Of these, 12 go.', '- 18 cases stay']) {
    const { status, output } = checked(text);
    assert.equal(status, 0, output);
    assert.match(output, /cases\.md:3: .*(30|12|18)[\s\S]*A Page Holds No Total Of Its Own Rows/, text);
  }
  for (const text of ['The table holds every case.', 'A run takes 31 seconds.', 'Version 0.12.30 holds them.', 'On 2026-12-30 they were read.', 'See `30` in the code.', 'A case is 30px wide.']) {
    const { status, output } = checked(text);
    assert.equal(status, 0);
    assert.doesNotMatch(output, /No Total/, text);
  }
  project.remove();
  project = new Project().commit({ [page]: `# Cases\n\nThe table holds 30 cases.\n\n${table}\n` }).stage({ [page]: `# Cases\n\nThe table holds 30 cases.\n\nEach case has an owner.\n\n${table}\n`, 'docs/development/other.md': '# Other\n\nThere are 30 doors.\n' });
  assert.doesNotMatch(project.run('writing-check.mjs').output, /No Total/, 'an older line, and a page with no table');
});

test('an active page past 400 lines or 30 KB warns and never refuses', () => {
  const longLines = `# Long\n\n${Array.from({ length: 405 }, (_, i) => `- Entry ${i + 1} holds a short fact.`).join('\n')}\n`;
  const bigBytes = `# Big\n\n${'A wide paragraph fills space. '.repeat(1100)}\n`;
  const shortPage = '# Short\n\nA short page stays quiet.\n';
  for (const [name, content] of [['docs/workspace/long.md', longLines], ['docs/workspace/big.md', bigBytes]]) {
    const result = check({}, { [name]: content });
    assert.equal(result.status, 0, result.output);
    assert.match(result.output, /Docs Are Hierarchical, Explicit And Short/, name);
    project.remove();
  }
  const ok = check({}, { 'docs/workspace/short.md': shortPage });
  assert.equal(ok.status, 0, ok.output);
  assert.doesNotMatch(ok.output, /Docs Are Hierarchical, Explicit And Short/);
});

test('an added list item over 400 prose characters refuses, while long link URLs and records or archive stay exempt', () => {
  const longProse = `- ${'A concise clause explains one piece of behavior clearly. '.repeat(9)}\n`;
  const longUrl = `- See [Settings](https://example.com/${'a/'.repeat(220)}settings.md) for the short rule.\n`;
  const refused = check({}, { 'docs/features/shop.md': `# Shop\n\n${longProse}` });
  assert.equal(refused.status, 1);
  assert.match(refused.output, /shop\.md:3:.*400-character cap.*Docs Are Hierarchical, Explicit And Short/);
  project.remove();
  const ok = check({}, {
    'docs/features/shop.md': `# Shop\n\n${longUrl}`,
    'docs/records/lessons.md': `# Lessons\n\n${longProse}`,
    'docs/development/archive/old.md': `# Old\n\n${longProse}`,
  });
  assert.equal(ok.status, 0, ok.output);
});
