// The removed specs of the update plan, and the adoption beside work in flight, run against the base script.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const INDEX = '# Standards\n\n- [UI](ui/overview.md) - screens\n';
const OVERVIEW = '# UI\n\n- [Alpha](alpha.md) - one\n- [Gamma](gamma.md) - three\n';
const NEW_OVERVIEW = '# UI\n\n- [Alpha](alpha.md) - one\n- [Beta](beta.md) - two\n- [Gamma](gamma.md) - three\n';
const page = (title, body = '') => `# ${title}\n\nA rule.\n${body}`;
const SOURCE = 'node_modules/coentrify/src';
const OLD = 'node_modules/.cache/coentrify/0.1.0/package/src';

// A project at a version, with coentrify 0.2.0 installed and 0.1.0 in the cache.
function setUp(version) {
  const files = {
    'node_modules/coentrify/package.json': JSON.stringify({ name: 'coentrify', version: '0.2.0' }),
    [`${SOURCE}/standards/overview.md`]: INDEX,
    [`${SOURCE}/standards/ui/overview.md`]: NEW_OVERVIEW,
    [`${SOURCE}/standards/ui/alpha.md`]: page('Alpha'),
    [`${SOURCE}/standards/ui/beta.md`]: page('Beta'),
    [`${SOURCE}/standards/ui/gamma.md`]: page('Gamma', '\nSee [Beta](beta.md).\n'),
    [`${SOURCE}/tools/specs/kept.md`]: '# Kept\n\nNew.\n',
    [`${OLD}/standards/overview.md`]: INDEX,
    [`${OLD}/standards/ui/overview.md`]: OVERVIEW,
    [`${OLD}/standards/ui/alpha.md`]: page('Alpha'),
    [`${OLD}/standards/ui/gamma.md`]: page('Gamma'),
    [`${OLD}/tools/specs/kept.md`]: '# Kept\n\nOld.\n',
    [`${OLD}/tools/specs/gone.md`]: '# Gone\n',
    'standards/overview.md': INDEX,
    'standards/ui/overview.md': OVERVIEW,
    'standards/ui/alpha.md': page('Alpha'),
    'standards/ui/gamma.md': page('Gamma', '\nOur own words.\n'),
  };
  return new Project({ version, folders: { docs: 'docs', standards: 'standards' }, modules: { ui: { alpha: 'tracked', gamma: 'customized' } } }).commit(files);
}

let project;
afterEach(() => project?.remove());

test('the plan names a removed spec by its old path, under a heading of its own', () => {
  project = setUp('0.1.0');
  const result = project.run('coentrify-update.mjs');
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /Specs removed, remove what the project built from them: 1\n- tools\/specs\/gone\.md/);
  assert.match(result.output, /Specs that changed, rebuild what the project built from them: 1\n- tools\/specs\/kept\.md/);
  assert.doesNotMatch(result.output, /\/dev\/null/);
});

test('the plan opens with the migrations after the project, up to the installed version, oldest first', () => {
  const migration = (version) => ({ [`${SOURCE}/changelog/migrations/${version}.md`]: `# Migration To ${version}\n\n- Every project - set ${version}\n` });
  project = setUp('0.1.0').commit({ [`${SOURCE}/changelog/migrations/overview.md`]: '# Migrations\n\n- A line of the index\n', ...['0.1.0', '0.1.2', '0.1.10', '0.2.0', '0.3.0'].map(migration).reduce((all, one) => ({ ...all, ...one })) });
  const { output } = project.run('coentrify-update.mjs');
  assert.match(output, /Migrations, [^\n]*: 3\nTo 0\.1\.2, [^\n]*:\n- Every project - set 0\.1\.2\nTo 0\.1\.10, [^\n]*:\n[^\n]*\nTo 0\.2\.0, /);
  assert.doesNotMatch(output, /set 0\.1\.0|set 0\.3\.0|line of the index/);
});

test('a package without migrations plans none', () => {
  project = setUp('0.1.0');
  assert.match(project.run('coentrify-update.mjs').output, /Migrations, [^\n]*: 0\n/);
});

test('an adoption runs beside changes to files it does not write, and names a customized standard whose source links it', () => {
  project = setUp('0.2.0');
  project.write('docs/notes.md', '# Notes\n').write('standards/ui/gamma.md', page('Gamma', '\nOur own words, in flight.\n'));
  const result = project.run('coentrify-update.mjs', '--adopt', 'ui/beta');
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /- ui\/gamma links ui\/beta/);
});

test('an adoption refuses while a file it writes has changes not committed, naming the file', () => {
  project = setUp('0.2.0');
  project.write('standards/ui/overview.md', `${OVERVIEW}- [Own](own.md) - mine\n`);
  const result = project.run('coentrify-update.mjs', '--adopt', 'ui/beta');
  assert.equal(result.status, 1);
  assert.match(result.output, /not committed: standards\/ui\/overview\.md\. Commit them first/);
});

test('the plan names a new standard of a module the project did not adopt, on one line per module', () => {
  const [oldLogs, newLogs] = [OLD, SOURCE].map((source) => `${source}/standards/logs`);
  project = setUp('0.1.0').commit({
    [`${oldLogs}/daily.md`]: page('Daily'),
    [`${newLogs}/daily.md`]: page('Daily'),
    [`${newLogs}/weekly.md`]: page('Weekly'),
    [`${newLogs}/yearly.md`]: page('Yearly'),
  });
  const { output } = project.run('coentrify-update.mjs');
  assert.match(output, /New in a module the project did not adopt, [^\n]*: 1\n- logs: weekly, yearly\n/);
  assert.match(output, /New modules, worth considering: 0\n/);
});

test('a new standard a migration asks every project for is required, and --apply adopts it', () => {
  const beta = '[Beta](../../standards/ui/beta.md)';
  const migrations = (version, line) => ({ [`${SOURCE}/changelog/migrations/${version}.md`]: `# Migration To ${version}\n\n${line}\n` });
  project = setUp('0.1.0').commit(migrations('0.2.0', `- Every project - add Beta to the Core Rules (${beta})`));
  const plan = project.run('coentrify-update.mjs');
  assert.match(plan.output, /New and required, [^\n]*: 1\n- ui\/beta/);
  assert.match(plan.output, /New in an adopted module, worth considering: 0/);
  const applied = project.run('coentrify-update.mjs', '--apply');
  assert.equal(applied.status, 0, applied.output);
  assert.equal(JSON.parse(readFileSync(join(project.root, 'coentrify.json'), 'utf8')).modules.ui.beta, 'tracked');
  for (const [version, line] of [['0.2.0', `- Every project with a look - read Beta (${beta})`], ['0.1.0', `- Every project - add Beta (${beta})`]]) {
    project.remove();
    project = setUp('0.1.0').commit(migrations(version, line));
    assert.match(project.run('coentrify-update.mjs').output, /New in an adopted module, worth considering: 1\n- ui\/beta/, line);
  }
});

test('a standard that is required brings its new part pages along, and no other page that shares its first words', () => {
  project = setUp('0.1.0').commit({
    [`${SOURCE}/standards/ui/overview.md`]: `${NEW_OVERVIEW}- [Beta: The Look](beta-the-look.md) - its look\n- [Beta Colors](beta-colors.md) - colors\n`,
    [`${SOURCE}/standards/ui/beta-the-look.md`]: page('Beta: The Look'),
    [`${SOURCE}/standards/ui/beta-colors.md`]: page('Beta Colors'),
    [`${SOURCE}/changelog/migrations/0.2.0.md`]: '# Migration To 0.2.0\n\n- Every project - set it up ([Beta](../../standards/ui/beta.md))\n',
  });
  const plan = project.run('coentrify-update.mjs').output;
  assert.match(plan, /New and required, [^\n]*: 2\n- ui\/beta-the-look, Beta: The Look\n- ui\/beta, Beta\n/);
  assert.match(plan, /worth considering: 1\n- ui\/beta-colors/);
  const { status, output } = project.run('coentrify-update.mjs', '--apply');
  assert.equal(status, 0, output);
  assert.equal(JSON.parse(readFileSync(join(project.root, 'coentrify.json'), 'utf8')).modules.ui['beta-the-look'], 'tracked');
});

test('a changed gate the project runs tracked is tried on an ordinary call, one that changed through its import included', () => {
  const says = (text, status) => `process.stderr.write(${JSON.stringify(text)}); process.exitCode = ${status};\n`;
  const scripts = `${SOURCE}/tools/scripts`;
  const same = { 'wait-gate.mjs': says('never read', 2), 'memory-gate.mjs': "import { word } from './shared.mjs';\nprocess.stderr.write(word); process.exitCode = 2;\n" };
  const before = { ...same, 'commit-gate.mjs': says('', 0), 'conductor-gate.mjs': says('', 0), 'shared.mjs': "export const word = 'old';\n" };
  const now = { ...same, 'commit-gate.mjs': says('no commit today', 2), 'conductor-gate.mjs': says('', 0).replace('""', '" "'), 'shared.mjs': "export const word = 'no notes today';\n" };
  const under = (folder, files) => Object.fromEntries(Object.entries(files).map(([name, text]) => [`${folder}/${name}`, text]));
  project = setUp('0.1.0').commit({ ...under(`${OLD}/tools/scripts`, before), ...under(scripts, now) });
  const config = JSON.parse(readFileSync(join(project.root, 'coentrify.json'), 'utf8'));
  const checks = Object.fromEntries(['commit-gate', 'conductor-gate', 'memory-gate', 'wait-gate'].map((name) => [name, 'tracked']));
  project.write('coentrify.json', JSON.stringify({ ...config, checks }));
  const { status, output } = project.run('coentrify-update.mjs');
  assert.equal(status, 0, output);
  assert.match(output, /Gates that changed, [^\n]*: 3\n/);
  assert.match(output, /- commit-gate refuses an ordinary call, [^\n]*git commit[^\n]*\nno commit today/);
  assert.match(output, /- conductor-gate lets an ordinary call through/);
  assert.match(output, /- memory-gate refuses an ordinary call, [^\n]*\nno notes today/);
  assert.doesNotMatch(output, /wait-gate/);
  project.write('coentrify.json', JSON.stringify({ ...config, checks: { ...checks, 'commit-gate': 'customized' } }));
  assert.match(project.run('coentrify-update.mjs').output, /Gates that changed, [^\n]*: 2\n/);
});

test('the real launch gate is tried on the first work in line, and says so where none stands', () => {
  const scripts = `${SOURCE}/tools/scripts`;
  const real = (name) => readFileSync(new URL(`../../tools/scripts/${name}`, import.meta.url), 'utf8');
  const names = readdirSync(new URL('../../tools/scripts/', import.meta.url)).filter((name) => name.endsWith('.mjs'));
  project = setUp('0.1.0').commit({ [`${OLD}/tools/scripts/tickets.mjs`]: '', ...Object.fromEntries(names.map((name) => [`${scripts}/${name}`, real(name)])) });
  const config = JSON.parse(readFileSync(join(project.root, 'coentrify.json'), 'utf8'));
  project.commit({ 'coentrify.json': JSON.stringify({ ...config, workflow: 'tickets', builders: 1, checks: { 'ready-work-gate': 'tracked' } }) });
  assert.match(project.run('coentrify-update.mjs').output, /- ready-work-gate no work stands in line/);
  const ticket = (id, more) => `---\nid: ${id}\ngo: 2026-10-23#1405\nsize: small\n${more}---\n\n# Name Of ${id}\n`;
  project.commit({ 'docs/development/features/feat-2.md': ticket('FEAT-2', ''), 'docs/development/archive/features/feat-1.md': ticket('FEAT-1', 'agent: builder-1\n') });
  assert.match(project.run('coentrify-update.mjs').output, /- ready-work-gate lets an ordinary call through/);
  project.commit({ 'docs/development/features/feat-3.md': ticket('FEAT-3', 'agent: builder-3\n') });
  assert.match(project.run('coentrify-update.mjs').output, /- ready-work-gate refuses an ordinary call, [^\n]*FEAT-2[^\n]*\n1 builders are at work/);
});
