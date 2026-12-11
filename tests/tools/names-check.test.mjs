// The cases of the Names Check spec, run against the base script.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const BRAM = '/content/characters/old-bram';
const WORLD = {
  'docs/content/characters/overview.md': `# Characters\n\n## Fields\n\n- Role\n\n## Entries\n\n- [Old Bram](${BRAM}) - the ferryman\n- [Wren](/content/characters/wren) - a fisher\n`,
  'docs/content/characters/old-bram.md': '# Old Bram\n\n- Role: ferryman\n- Also called: Bram and the Ferryman\n- Not: Bram Street\n\nOld Bram rows the river.\n',
  'docs/content/characters/wren.md': '# Wren\n\n- Role: fisher\n\nWren fishes off the pier.\n',
};

function check(files, world = WORLD) {
  project = new Project().commit(world).stage(files);
  return project.run('names-check.mjs');
}

test('a first mention without a link refuses in each section, naming the page, the line and the link to add', () => {
  const result = check({ 'docs/features/ferry.md': `# Ferry\n\nThe ferry waits for Bram.\n\n## Crossing\n\nBram rows. [Old Bram](${BRAM}) rests.\n` });
  assert.equal(result.status, 1);
  assert.match(result.output, /docs\/features\/ferry\.md:3: names Bram unlinked at its first mention in the page's opening/);
  assert.match(result.output, /ferry\.md:7: names Bram unlinked at its first mention in the section Crossing\. Link it to its entry, \[Bram\]\(\/content\/characters\/old-bram\)/);
});

test('a linked first mention passes, a later mention in its section passes, and the article of a name is read in either case', () => {
  const passed = check({ 'docs/features/ferry.md': `# Ferry\n\nThe ferry waits for [Bram](${BRAM}), and Bram rows.\n\n## Crossing\n\nAt dusk [the Ferryman](${BRAM}#voice) sings, and the Ferryman rests.\n` });
  assert.equal(passed.status, 0, passed.output);
  project.remove();
  const refused = check({ 'docs/features/ferry.md': '# Ferry\n\nAt dusk the Ferryman sings.\n' });
  assert.equal(refused.status, 1);
  assert.match(refused.output, /\[the Ferryman\]\(\/content\/characters\/old-bram\)/);
});

test('a Not phrase, a heading, code, a front matter, a bare address, the text of a link to another page and a development page pass', () => {
  const result = check({
    'docs/features/ferry.md': '---\ntitle: Bram\n---\n\n# Bram\n\n## Bram\n\nThe ferry leaves from Bram Street, as `Bram`, <https://example.com/Bram>, https://example.com/Bram and [a guide to Bram\'s crossing](/features/guide) say.\n\n```\nBram\n```\n',
    'docs/development/features/feat-1-ferry.md': '# Ferry\n\nBram rows.\n',
  });
  assert.equal(result.status, 0, result.output);
});

test("an entry's names pass on its own page, and another entry's name there is held", () => {
  const passed = check({ 'docs/content/characters/old-bram.md': '# Old Bram\n\n- Also called: Bram\n\nBram rows, and Old Bram sings.\n' });
  assert.equal(passed.status, 0, passed.output);
  project.remove();
  const refused = check({ 'docs/content/characters/old-bram.md': '# Old Bram\n\n- Also called: Bram\n\nBram rows past Wren.\n' });
  assert.equal(refused.status, 1);
  assert.match(refused.output, /names Wren unlinked/);
});

test('a link whose whole text is a name and whose address is another page refuses', () => {
  const result = check({ 'docs/features/ferry.md': '# Ferry\n\nAsk [Bram](/features/guide).\n' });
  assert.equal(result.status, 1);
  assert.match(result.output, /ferry\.md:3: links the name Bram to \/features\/guide, and Bram names the entry \/content\/characters\/old-bram/);
});

test('a longer name is read whole, so a place named Wren Lane is no mention of Wren', () => {
  const world = {
    ...WORLD,
    'docs/content/places/overview.md': '# Places\n\n## Entries\n\n- [Wren Lane](/content/places/wren-lane) - a street\n',
    'docs/content/places/wren-lane.md': '# Wren Lane\n',
  };
  const result = check({ 'docs/features/town.md': '# Town\n\n[Wren Lane](/content/places/wren-lane) runs to the pier.\n' }, world);
  assert.equal(result.status, 0, result.output);
});

test('a name two entries hold refuses, naming both', () => {
  const world = {
    ...WORLD,
    'docs/content/places/overview.md': '# Places\n\n## Entries\n\n- [Bram](/content/places/bram) - a village\n',
  };
  const result = check({ 'docs/content/places/bram.md': '# Bram\n' }, world);
  assert.equal(result.status, 1);
  assert.match(result.output, /docs\/content\/characters\/old-bram\.md and docs\/content\/places\/bram\.md both hold the name Bram/);
});

test("an entry its kind's overview leaves out refuses, and so does a kind with no overview", () => {
  const result = check({
    'docs/content/characters/mira.md': '# Mira\n',
    'docs/content/places/pier.md': '# The Pier\n',
  });
  assert.equal(result.status, 1);
  assert.match(result.output, /docs\/content\/characters\/overview\.md leaves out the entry docs\/content\/characters\/mira\.md/);
  assert.match(result.output, /docs\/content\/places has no overview\.md/);
});

test('--fix links every first mention in the working tree, the check reads the staged text, and passes once the fix is staged', () => {
  const page = 'docs/features/ferry.md';
  project = new Project().commit(WORLD).stage({ [page]: '# Ferry\n\nThe ferry waits for Bram, and Bram rows.\n\n## Crossing\n\nAt dusk the Ferryman sings to Wren.\n' });
  const fixed = project.run('names-check.mjs', '--fix');
  assert.equal(fixed.status, 0, fixed.output);
  assert.match(fixed.output, /linked 3 first mentions on 1 page/);
  assert.equal(
    readFileSync(join(project.root, page), 'utf8'),
    `# Ferry\n\nThe ferry waits for [Bram](${BRAM}), and Bram rows.\n\n## Crossing\n\nAt dusk [the Ferryman](${BRAM}) sings to [Wren](/content/characters/wren).\n`,
  );
  assert.equal(project.run('names-check.mjs').status, 1);
  project.stage({});
  const result = project.run('names-check.mjs');
  assert.equal(result.status, 0, result.output);
});

test('a project without content passes, and an unknown argument refuses, changing nothing', () => {
  const passed = check({ 'docs/features/ferry.md': '# Ferry\n\nBram rows.\n' }, {});
  assert.equal(passed.status, 0, passed.output);
  const refused = project.run('names-check.mjs', '--fx');
  assert.equal(refused.status, 2);
  assert.match(refused.output, /usage: names-check\.mjs \[--fix \| --worktree\]/);
});

test('a name inside a code span a line break splits passes as code', () => {
  const result = check({ 'docs/features/ferry.md': '# Ferry\n\n- An example, `Bram rows\n  past Wren`, as written.\n' });
  assert.equal(result.status, 0, result.output);
});

test("a link whose target reads one of an entry's names passes and counts as the first mention, an alias included", () => {
  const result = check({
    'docs/features/ferry.md': `# Ferry\n\n- [Old Bram](#old-bram) - the ferryman\n- [Bram](models/old-bram.md) - his model\n- [the Ferryman](/world/people#old-bram) - in the world\n\nBram waits.\n\n## Old Bram\n\n[Bram](${BRAM}) rows.\n`,
    'docs/features/models/old-bram.md': '# Old Bram\n',
    'docs/world/people.md': '# People\n\n## Old Bram\n\n[The Ferryman](/content/characters/old-bram) rows.\n',
  });
  assert.equal(result.status, 0, result.output);
});

test('a name linked to a page or a heading that reads another name refuses', () => {
  const result = check({
    'docs/features/ferry.md': '# Ferry\n\n[Old Bram](/features/guide) and [Old Bram](#crossing).\n\n## Crossing\n',
    'docs/features/guide.md': '# Guide\n',
  });
  assert.equal(result.status, 1);
  assert.match(result.output, /links the name Old Bram to \/features\/guide/);
  assert.match(result.output, /links the name Old Bram to #crossing/);
});

const SPY = {
  ...WORLD,
  'docs/content/characters/old-bram.md': '# Old Bram\n\n- Role: ferryman\n- Also called: Bram, the ferryman and Bram the Man (his name as the spy, from the second act)\n- Not: Bram Street\n',
};

test('an alias is read in any case and without its the, and its note in brackets is no part of it', () => {
  const result = check({ 'docs/features/ferry.md': '# Ferry\n\nAt dusk the FERRYMAN sings.\n\n## Spy\n\nBram the Man waits, as the spy, from the second act.\n\n## Boats\n\nA ferryman rows.\n' }, SPY);
  assert.equal(result.status, 1);
  assert.match(result.output, /ferry\.md:3: names the FERRYMAN unlinked.*\[the FERRYMAN\]\(\/content\/characters\/old-bram\)/);
  assert.match(result.output, /ferry\.md:7: names Bram the Man unlinked/);
  assert.match(result.output, /ferry\.md:11: names ferryman unlinked/);
  assert.doesNotMatch(result.output, /his name|second act/);
});

test('a title is read in its own case, and a Not phrase in any case', () => {
  const result = check({ 'docs/features/ferry.md': '# Ferry\n\nA wren sings on bram street.\n' }, SPY);
  assert.equal(result.status, 0, result.output);
});

test('a commit that touches no page and not coentrify.json reads nothing, whatever the tree holds', () => {
  const world = {
    ...WORLD,
    'docs/content/places/overview.md': '# Places\n\n## Entries\n\n- [Bram](/content/places/bram) - a village\n',
    'docs/content/places/bram.md': '# Bram\n',
  };
  const result = check({ 'src/ferry.ts': 'export const ferry = 1;\n' }, world);
  assert.equal(result.status, 0, result.output);
});

test('a name two entries hold in different cases refuses, naming both', () => {
  const world = {
    ...SPY,
    'docs/content/places/overview.md': '# Places\n\n## Entries\n\n- [The Ferryman](/content/places/the-ferryman) - an inn\n',
  };
  const result = check({ 'docs/content/places/the-ferryman.md': '# The Ferryman\n' }, world);
  assert.equal(result.status, 1);
  assert.match(result.output, /old-bram\.md and docs\/content\/places\/the-ferryman\.md both hold the name/);
});

const WANDERER = {
  ...WORLD,
  'docs/content/characters/overview.md': `# Characters\n\n## Entries\n\n- [Old Bram](${BRAM}) - the ferryman\n- [Wren](/content/characters/wren) - a fisher\n- [The Wanderer](/content/characters/the-wanderer) - the player's own character\n`,
  'docs/content/characters/the-wanderer.md': "# The Wanderer\n\n- Also called: the traveler\n- Linked: once per page\n\nThe player's own character.\n",
};

test('an entry linked once per page refuses only its first mention on the page, and --fix links that one alone', () => {
  const page = 'docs/features/road.md';
  const text = '# Road\n\nThe traveler meets Bram.\n\n## Camp\n\nThe Wanderer rests, and Bram sings.\n';
  const refused = check({ [page]: text }, WANDERER);
  assert.equal(refused.status, 1);
  assert.match(refused.output, /road\.md:3: names The traveler unlinked at its first mention on the page/);
  assert.match(refused.output, /road\.md:7: names Bram unlinked at its first mention in the section Camp/);
  assert.doesNotMatch(refused.output, /road\.md:7: names The Wanderer/);
  assert.equal(project.run('names-check.mjs', '--fix').status, 0);
  assert.equal(
    readFileSync(join(project.root, page), 'utf8'),
    `# Road\n\n[The traveler](/content/characters/the-wanderer) meets [Bram](${BRAM}).\n\n## Camp\n\nThe Wanderer rests, and [Bram](${BRAM}) sings.\n`,
  );
});

test('a Linked line with another value refuses, and an overview that leaves the entry out still refuses', () => {
  const result = check({
    'docs/content/characters/the-wanderer.md': '# The Wanderer\n\n- Linked: never\n',
    'docs/content/characters/overview.md': `# Characters\n\n## Entries\n\n- [Old Bram](${BRAM}) - the ferryman\n- [Wren](/content/characters/wren) - a fisher\n`,
  }, WANDERER);
  assert.equal(result.status, 1);
  assert.match(result.output, /its Linked line reads "never", and the line takes once per page alone/);
  assert.match(result.output, /leaves out the entry docs\/content\/characters\/the-wanderer\.md/);
});

test('an alias with a capital is read in its own case, so the Director stays apart from the director', () => {
  const world = {
    ...WORLD,
    'docs/content/characters/overview.md': `# Characters\n\n## Entries\n\n- [Old Bram](${BRAM}) - the ferryman\n- [Wren](/content/characters/wren) - a fisher\n- [Mara](/content/characters/mara) - the boss\n`,
    'docs/content/characters/mara.md': '# Mara\n\n- Also called: the Director\n',
  };
  const plain = check({ 'docs/features/plan.md': '# Plan\n\nThe director approves the plan.\n\n## Review\n\nA [director](/features/guide) reads it.\n' }, world);
  assert.equal(plain.status, 0, plain.output);
  project.remove();
  const named = check({ 'docs/features/plan.md': '# Plan\n\nThe Director waits in her office.\n' }, world);
  assert.equal(named.status, 1);
  assert.match(named.output, /names The Director unlinked/);
});

test('with --worktree and nothing staged, an untracked page with an unlinked first mention refuses, and the index stays empty', () => {
  project = new Project().commit(WORLD).write('docs/features/ferry.md', '# Ferry\n\nThe ferry waits for Bram.\n');
  const result = project.run('names-check.mjs', '--worktree');
  assert.equal(result.status, 1);
  assert.match(result.output, /docs\/features\/ferry\.md:3: names Bram unlinked/);
  assert.equal(project.git('diff', '--cached', '--name-only'), '');
});

test('with --worktree, a pass names the count of pages it read, untracked ones included', () => {
  project = new Project().commit(WORLD).write('docs/features/ferry.md', `# Ferry\n\nThe ferry waits for [Bram](${BRAM}).\n`);
  const result = project.run('names-check.mjs', '--worktree');
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /names: read 4 pages of the working tree, untracked included/);
});
