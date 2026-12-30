// The specifics check, run with a stand-in claude, so no real agent runs in a test.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, symlinkSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const SCRIPT = '../../scripts/check-specifics.mjs';
const LOG = 'agents.log';
const FINDING = 'The Underworld';
const NO_FINISH = 'the agent dies on this page';
const NO_COUNT = 'the agent forgets its count on this page';
const TOGETHER = 'AGENTS_TOGETHER';

// Reads the pages its prompt lists, as the real agent does, and acts on what a test planted in them. With
// AGENTS_TOGETHER set, an agent waits for that many to have started and stays a moment, so one too many shows.
const STAND_IN = `#!${process.execPath}
const { appendFileSync, readFileSync } = require('node:fs');
const log = (event) => appendFileSync('${LOG}', JSON.stringify(event) + '\\n');
const started = () => readFileSync('${LOG}', 'utf8').split('\\n').filter((line) => line.includes('"start"')).length;
const pause = (milliseconds) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, milliseconds);
const prompt = process.argv[process.argv.indexOf('-p') + 1];
const pages = prompt.split('\\n').filter((line) => /^- standards\\/\\S+\\.md$/.test(line)).map((line) => line.slice(2));
log({ event: 'start', pages });
if (process.env.${TOGETHER}) {
  for (let waited = 0; started() < Number(process.env.${TOGETHER}) && waited < 10000; waited += 20) pause(20);
  pause(400);
}
const texts = pages.map((page) => [page, readFileSync(page, 'utf8')]);
const holds = (words) => texts.some(([, text]) => text.includes(words));
const findings = texts.filter(([, text]) => text.includes('${FINDING}')).map(([page]) => page + ':1 - ${FINDING}');
log({ event: 'end' });
if (holds('${NO_FINISH}')) {
  console.log('Error: Exceeded USD budget (5)');
  console.error('the stand-in died');
  process.exitCode = 1;
} else {
  console.log([...findings, ...(holds('${NO_COUNT}') ? [] : ['FINDINGS: ' + findings.length])].join('\\n'));
}
`;

let project;
afterEach(() => project.remove());

const page = (number) => `standards/lamps/lamp-${String(number).padStart(3, '0')}.md`;

// A tagged project whose pages were added after the tag, each plain but for the texts planted by their number.
function standards(count, planted = {}) {
  project = new Project().commit({ 'standards/lamps/old.md': '# Old\n' });
  project.git('tag', 'v0.0.1');
  project.write('bin/claude', STAND_IN);
  chmodSync(join(project.root, 'bin/claude'), 0o755);
  const pages = Array.from({ length: count }, (_, index) => [page(index + 1), `# Lamp\n\n${planted[index + 1] ?? 'A lamp gives light.'}\n`]);
  return project.stage({ 'standards/lamps/overview.md': '# Overview\n', ...Object.fromEntries(pages) });
}

function check(variables = {}, ...args) {
  return project.within({ PATH: [join(project.root, 'bin'), process.env.PATH].join(delimiter), ...variables }, SCRIPT, '', ...args);
}

function agents() {
  const log = join(project.root, LOG);
  return existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n').map((line) => JSON.parse(line)) : [];
}

const shares = () => agents().filter(({ event }) => event === 'start').map(({ pages }) => pages);

test('the changed standards are read once each in even shares, and the findings of every share add up', () => {
  standards(60, { 1: FINDING, 21: FINDING, 40: FINDING, 60: FINDING });
  const { status, output } = check();
  assert.equal(status, 1, output);
  assert.match(output, /^specifics: a fresh agent reads 60 standards changed since v0\.0\.1, in 3 shares$/m);
  assert.deepEqual(shares().map((share) => share.length), [20, 20, 20]);
  assert.deepEqual(shares().flat().sort(), Array.from({ length: 60 }, (_, index) => page(index + 1)));
  for (const number of [1, 21, 40, 60]) {
    assert.ok(output.includes(`${page(number)}:1 - ${FINDING}`), output);
  }
  assert.match(output, /\nspecifics: 3 shares together\nFINDINGS: 4\n$/);
});

test('no finding in any share passes', () => {
  standards(27);
  const { status, output } = check();
  assert.equal(status, 0, output);
  assert.equal(shares().length, 2);
  assert.match(output, /\nspecifics: 2 shares together\nFINDINGS: 0\n$/);
});

test('a share whose agent does not finish fails with 2, says why, and the other shares still print', () => {
  standards(60, { 1: FINDING, 30: NO_FINISH });
  const { status, output } = check();
  assert.equal(status, 2, output);
  assert.match(output, /^specifics: share 2 of 3: the agent did not finish: the stand-in died$/m);
  assert.match(output, /^Error: Exceeded USD budget \(5\)$/m);
  assert.ok(output.includes(`${page(1)}:1 - ${FINDING}`), output);
  assert.doesNotMatch(output, /together/);
});

test('a share with no FINDINGS line fails with 2, whatever the other shares found', () => {
  standards(60, { 1: FINDING, 60: NO_COUNT });
  const { status, output } = check();
  assert.equal(status, 2, output);
  assert.match(output, /^specifics: share 3 of 3: the agent gave no FINDINGS line, so the check did not pass$/m);
});

test('a missing claude command fails with 2, never as a finding', () => {
  standards(1);
  mkdirSync(join(project.root, 'git-alone'));
  symlinkSync(execFileSync('which', ['git'], { encoding: 'utf8' }).trim(), join(project.root, 'git-alone/git'));
  const { status, output } = check({ PATH: join(project.root, 'git-alone') });
  assert.equal(status, 2, output);
  assert.match(output, /the agent did not finish: .*ENOENT/);
});

test('with --all every standard is read, four agents side by side and never a fifth', () => {
  standards(104);
  const { status, output } = check({ [TOGETHER]: '4' }, '--all');
  assert.equal(status, 0, output);
  assert.match(output, /^specifics: a fresh agent reads 105 standards, in 5 shares$/m);
  assert.ok(shares().flat().includes('standards/lamps/old.md'));
  let running = 0;
  const most = Math.max(...agents().map(({ event }) => (running += event === 'start' ? 1 : -1)));
  assert.equal(most, 4);
});

test('the pages named are read alone, an overview aside', () => {
  standards(3);
  const { status, output } = check({}, page(2), 'standards/lamps/overview.md');
  assert.equal(status, 0, output);
  assert.match(output, /^specifics: a fresh agent reads 1 standards?, in 1 share$/m);
  assert.deepEqual(shares(), [[page(2)]]);
});

test('with no standard changed since the tag, no agent runs and the check passes', () => {
  standards(0);
  const { status, output } = check();
  assert.equal(status, 0, output);
  assert.match(output, /no standard changed since v0\.0\.1/);
  assert.deepEqual(agents(), []);
});
