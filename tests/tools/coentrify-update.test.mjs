// The removed specs of the update plan, and the adoption beside work in flight, run against the base script.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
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

// A project whose decisions link filings, with a changelog that answers three of them.
const ISSUES = 'https://github.com/coentrify/coentrify/issues';
const DECISIONS = [
  '# Decisions',
  '',
  `- Gamma is customized, since an open link fails ([31](${ISSUES}/31)).`,
  `- The Wait Gate waits for a fix, coentrify#32.`,
  `- Gamma leaves a line out ([33](${ISSUES}/33)).`,
  `- Gamma counts by hand ([3](${ISSUES}/3)).`,
  `- The Kind Check is the project's own ([34](${ISSUES}/34)).`,
  '- Alpha was adopted at the setup.',
  '',
].join('\n');
function withDecisions(version, files = { 'standards/decisions.md': DECISIONS }) {
  const answers = (number, line) => ({ [`${SOURCE}/changelog/${number}.md`]: `# ${number}\n\n${line}\n- 3 standards in 1 module\n` });
  project = setUp(version).commit({
    ...answers('0.1.0', '- Kind Check: a kind has a name, #34'),
    ...answers('0.1.2', `- Anchor Check: an open link passes ([31](${ISSUES}/31))`),
    ...answers('0.2.0', `- Wait Gate: a loop is read ([32](${ISSUES}/32))`),
    ...answers('0.1.5', '- Beta: see [Rules](../standards/ui/beta.md#33) and the [list](#3-rules)'),
    ...answers('0.3.0', `- Gamma holds the line ([33](${ISSUES}/33))`),
    ...files,
  });
  const config = JSON.parse(readFileSync(join(project.root, 'coentrify.json'), 'utf8'));
  return project.commit({ 'coentrify.json': JSON.stringify({ ...config, checks: { 'kind-check': 'customized', 'wait-gate': 'tracked' } }) });
}

test('the plan names each line of the decisions whose filing a version after the project answers, with the answer', () => {
  const { status, output } = withDecisions('0.1.0').run('coentrify-update.mjs');
  assert.equal(status, 0, output);
  const section = output.split('\n\n').find((part) => part.startsWith('Exceptions'));
  assert.match(section, /^Exceptions [^\n]*: 2, of 5 lines in standards\/decisions\.md that link a filing\n/);
  assert.match(section, /- standards\/decisions\.md:3, Gamma is customized, since an open link fails[^\n]*\n {2}31, answered in 0\.1\.2: Anchor Check: an open link passes/);
  assert.match(section, /- standards\/decisions\.md:4, The Wait Gate waits[^\n]*\n {2}32, answered in 0\.2\.0: Wait Gate: a loop is read/);
  assert.doesNotMatch(section, /:5,|:6,|:7,|:8,/);
});

test('--answered reads every version up to the installed one, at the installed version too, and keeps to what is customized now', () => {
  const { status, output } = withDecisions('0.2.0').run('coentrify-update.mjs', '--answered');
  assert.equal(status, 0, output);
  assert.match(output, /^Exceptions [^\n]*: 2, of 5 lines in standards\/decisions\.md that link a filing\n/);
  assert.match(output, /decisions\.md:3, Gamma[^\n]*\n {2}31, answered in 0\.1\.2: /);
  assert.match(output, /decisions\.md:7, The Kind Check[^\n]*\n {2}34, answered in 0\.1\.0: /);
  assert.match(output, /Answered too, in a line that names no standard and no check customized now: standards\/decisions\.md:4\n/);
  assert.doesNotMatch(output, /Migrations|:5,|:6,/);
});

test('a project whose decisions link no filing, or that has none, is told how little was read', () => {
  for (const files of [{ 'standards/decisions.md': '# Decisions\n\n- Gamma is customized.\n' }, {}]) {
    withDecisions('0.1.0', files);
    for (const flags of [[], ['--answered']]) {
      const { status, output } = project.run('coentrify-update.mjs', ...flags);
      assert.equal(status, 0, output);
      assert.match(output, /Exceptions [^\n]*: 0, of 0 lines in standards\/decisions\.md that link a filing\n/);
    }
    project.remove();
  }
  project = undefined;
});

test('--answered beside another flag is refused with the usage', () => {
  const { status, output } = withDecisions('0.1.0').run('coentrify-update.mjs', '--answered', '--apply');
  assert.equal(status, 2);
  assert.match(output, /usage: .*--answered/);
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

// The plan of a project at 0.1.0 for migration lines of 0.2.0, with modules of its own choice.
function planFor(lines, modules = {}) {
  project?.remove();
  project = setUp('0.1.0').commit({ [`${SOURCE}/changelog/migrations/0.2.0.md`]: `# Migration To 0.2.0\n\n${lines.join('\n')}\n` });
  for (const source of [OLD, SOURCE]) {
    project.write(`${source}/standards/ui/delta.md`, page('Delta')).write(`${source}/standards/logs/daily.md`, page('Daily'));
  }
  const config = JSON.parse(readFileSync(join(project.root, 'coentrify.json'), 'utf8'));
  project.commit({ 'coentrify.json': JSON.stringify({ ...config, modules: { ui: { ...config.modules.ui, ...modules.ui }, ...(modules.logs && { logs: modules.logs }) } }) });
  return project.run('coentrify-update.mjs').output;
}
const NOT_ADOPTED = 'Linked by a migration and not adopted, [^\\n]*';
const adopting = (standard) => `node node_modules/coentrify/src/tools/scripts/coentrify-update.mjs --adopt ${standard}`;

test('the plan names each standard a migration links that the project has not adopted, with who the line is for and the command', () => {
  const delta = '- Project that tracks tickets - add the check ([Delta](../../standards/ui/delta.md#the-cause))';
  const daily = '- Project with a log - write it ([Daily](../../standards/logs/daily.md))';
  const output = planFor([delta, daily, '- Every project - read Delta again ([Delta](../../standards/ui/delta.md))']);
  assert.match(output, new RegExp(`${NOT_ADOPTED}: 2\\n- ui/delta, Delta, for: Project that tracks tickets. Every project\\n  ${adopting('ui/delta')}\\n- logs/daily, Daily, for: Project with a log\\n  ${adopting('logs/daily')}\\n`));
  assert.match(output, /Migrations, [^\n]*: 1\n/);
});

test('a standard a migration links is not named where the project holds it, a customized one and one of its own source included', () => {
  const line = (path) => `- Project with a log - write it ([Page](../../${path}))`;
  for (const [path, modules] of [
    ['standards/ui/delta.md', { ui: { delta: 'tracked' } }],
    ['standards/ui/delta.md', { ui: { delta: 'customized' } }],
    ['standards/logs/daily.md', { logs: { source: 'our-package' } }],
    ['tools/specs/kept.md', {}],
    ['standards/ui/overview.md', {}],
    ['standards/ui/gone-since.md', {}],
  ]) {
    assert.match(planFor([line(path)], modules), new RegExp(`${NOT_ADOPTED}: 0\\n`), path);
  }
});

test('a standard --apply adopts is not named a second time, and the command of the plan adopts what it names', () => {
  const output = planFor(['- Every project - add Beta ([Beta](../../standards/ui/beta.md))', '- Project that tracks tickets - add Delta ([Delta](../../standards/ui/delta.md))']);
  assert.match(output, /New and required, [^\n]*: 1\n- ui\/beta/);
  assert.match(output, new RegExp(`${NOT_ADOPTED}: 1\\n- ui/delta, `));
  assert.equal(project.run('coentrify-update.mjs', '--apply').status, 0);
  project.commit({});
  const { status, output: adoption } = project.run('coentrify-update.mjs', '--adopt', 'ui/delta');
  assert.equal(status, 0, adoption);
  assert.equal(JSON.parse(readFileSync(join(project.root, 'coentrify.json'), 'utf8')).modules.ui.delta, 'tracked');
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

// A project whose tracked Alpha links Hits, and an update that splits Hits into a part and points Alpha at the part.
function splitHits(hits, line = '') {
  project?.remove();
  const overview = '# UI\n\n- [Alpha](alpha.md) - one\n- [Gamma](gamma.md) - three\n- [Hits](hits.md) - blows\n';
  const whole = (source, body) => ({ [`${source}/standards/ui/hits.md`]: page('Hits', body) });
  project = setUp('0.1.0').commit({
    ...whole(OLD, '\n## The Swing\n\nWide.\n'), ...whole(SOURCE, '\nSee [Hits: The Swing](hits-the-swing.md).\n'),
    [`${OLD}/standards/ui/overview.md`]: overview,
    [`${OLD}/standards/ui/alpha.md`]: page('Alpha', '\nA hit lands ([Hits](hits.md#the-swing)).\n'),
    [`${SOURCE}/standards/ui/overview.md`]: `${overview}- [Hits: The Swing](hits-the-swing.md) - the swing\n- [Beta](beta.md) - two\n`,
    [`${SOURCE}/standards/ui/alpha.md`]: page('Alpha', '\nA hit lands ([Hits: The Swing](hits-the-swing.md)).\n'),
    [`${SOURCE}/standards/ui/hits-the-swing.md`]: page('Hits: The Swing'),
    [`${SOURCE}/changelog/migrations/0.2.0.md`]: `# Migration To 0.2.0\n\n${line}\n`,
  });
  const config = JSON.parse(readFileSync(join(project.root, 'coentrify.json'), 'utf8'));
  project.commit({ 'coentrify.json': JSON.stringify({ ...config, modules: { ui: { ...config.modules.ui, ...hits } } }) });
  if (hits.hits) {
    project.commit({ 'standards/ui/hits.md': page('Hits'), 'standards/ui/overview.md': overview });
  }
  return project.run('coentrify-update.mjs').output;
}

test('a part split off a standard the project left out is offered with its whole named, and --apply leaves it out with its links', () => {
  const plan = splitHits({});
  assert.match(plan, /New and required, [^\n]*: 0\n/);
  assert.match(plan, /worth considering: 2\n(?:- ui\/beta, Beta\n)?- ui\/hits-the-swing, Hits: The Swing, a part of Hits, which the project left out\n/);
  const { status, output } = project.run('coentrify-update.mjs', '--apply');
  assert.equal(status, 0, output);
  assert.equal(JSON.parse(readFileSync(join(project.root, 'coentrify.json'), 'utf8')).modules.ui['hits-the-swing'], undefined);
  assert.equal(project.run('unlink-missing-standards.mjs', 'standards').status, 0);
  const alpha = readFileSync(join(project.root, 'standards/ui/alpha.md'), 'utf8');
  assert.match(alpha, /A hit lands/);
  assert.doesNotMatch(alpha, /hits-the-swing/);
});

test('a part is required where the project holds its whole, or where a migration asks every project for the part', () => {
  const required = /New and required, [^\n]*: 1\n- ui\/hits-the-swing, Hits: The Swing\n/;
  assert.match(splitHits({ hits: 'tracked' }), required);
  assert.match(splitHits({}, '- Every project - swing wide ([Hits: The Swing](../../standards/ui/hits-the-swing.md))'), required);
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

test('the plan names each changed base script a tracked check runs, with its difference, one it imports included', () => {
  const under = (folder, files) => Object.fromEntries(Object.entries(files).map(([name, text]) => [`${folder}/tools/scripts/${name}`, text]));
  const same = { 'image-check.mjs': '// same\n', 'kind-check.mjs': '// old\n', 'names-check.mjs': "import { a } from './shared.mjs';\n", 'cause-check.mjs': "import { a } from './shared.mjs';\n", 'lesson-check.mjs': '// old\n', 'shared.mjs': 'export const a = 1;\n', 'left-out-check.mjs': '// old\n' };
  const now = { ...same, 'kind-check.mjs': '// new\n', 'shared.mjs': 'export const a = 2;\n', 'lesson-check.mjs': '// new\n', 'left-out-check.mjs': '// new\n' };
  project = setUp('0.1.0').commit({ ...under(OLD, same), ...under(SOURCE, now) });
  const config = JSON.parse(readFileSync(join(project.root, 'coentrify.json'), 'utf8'));
  const checks = { 'image-check': 'tracked', 'kind-check': 'tracked', 'names-check': 'tracked', 'cause-check': 'tracked', 'lesson-check': 'customized', landing: 'tracked' };
  project.write('coentrify.json', JSON.stringify({ ...config, checks }));
  const section = () => project.run('coentrify-update.mjs').output.split('\n\n').find((part) => part.includes('for a check the project runs tracked'));
  assert.match(section(), /^Base scripts that changed, for a check the project runs tracked[^\n]*: 2\n- kind-check: git diff --no-index [^\n]*0\.1\.0[^\n]*kind-check\.mjs [^\n]*kind-check\.mjs\n- shared, read by cause-check, names-check: git diff [^\n]*shared\.mjs$/);
  project.commit(under(SOURCE, same));
  assert.match(section(), /: 0$/);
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
  const { output } = project.run('coentrify-update.mjs');
  assert.match(output, /- ready-work-gate refuses an ordinary call, [^\n]*FEAT-2[^\n]*\n1 builders are at work/);
  assert.match(output, /Asked again in a scratch copy with no branch that waits and every builder's slot free, the gate lets the call through/);
  project.commit({ 'docs/development/features/feat-3.md': ticket('FEAT-3', '') });
  project.git('switch', '-q', '-c', 'feat-3');
  project.commit({ 'docs/development/features/feat-3.md': `${ticket('FEAT-3', '')}\n## Done\n\n### Proof\n\n- npm test: passed\n` });
  project.git('switch', '-q', 'main');
  const waits = project.run('coentrify-update.mjs').output;
  assert.match(waits, /- ready-work-gate refuses an ordinary call, [^\n]*\nFinished work waits to land/);
  assert.match(waits, /Asked again in a scratch copy [^\n]*, the gate lets the call through/);
});

// A project whose changed gate holds the text given, with the settings and the files given beside it.
function withGate(name, text, settings = {}, files = {}) {
  const scripts = 'tools/scripts';
  project = setUp('0.1.0').commit({ [`${OLD}/${scripts}/${name}.mjs`]: '', [`${SOURCE}/${scripts}/${name}.mjs`]: text, ...files });
  const config = JSON.parse(readFileSync(join(project.root, 'coentrify.json'), 'utf8'));
  return project.commit({ 'coentrify.json': JSON.stringify({ ...config, ...settings, checks: { [name]: 'tracked' } }) });
}
const LAUNCH = "---\nid: FEAT-2\ngo: 2026-10-23#1405\nsize: small\n---\n\n# Name Of FEAT-2\n";
const TICKETS = { workflow: 'tickets', builders: 1 };
const refuses = (reason) => `console.error(${JSON.stringify(reason)}); process.exitCode = 2;`;

test('a wrong refusal behind a right one is named, and the copy leaves the project as it was', () => {
  const gate = `import { readFileSync } from 'node:fs';\nif (JSON.parse(readFileSync('coentrify.json', 'utf8')).builders < 2) { ${refuses('every slot is taken')} } else { ${refuses('no ticket may start on a Tuesday')} }\n`;
  withGate('ready-work-gate', gate, TICKETS);
  project.write('docs/development/features/feat-2.md', LAUNCH);
  const before = [project.git('status', '--porcelain'), project.git('for-each-ref'), readFileSync(join(project.root, 'coentrify.json'), 'utf8')];
  const temporary = mkdtempSync(join(tmpdir(), 'coentrify-check-'));
  const { status, output } = project.within({ TMPDIR: temporary, TEMP: temporary }, 'coentrify-update.mjs', '');
  const left = readdirSync(temporary);
  rmSync(temporary, { recursive: true, force: true });
  assert.equal(status, 0, output);
  assert.match(output, /- ready-work-gate refuses an ordinary call, [^\n]*\nevery slot is taken\n/);
  assert.match(output, /Asked again in a scratch copy [^\n]*, the gate refuses for another reason, which has to hold as well:\nno ticket may start on a Tuesday/);
  assert.deepEqual([project.git('status', '--porcelain'), project.git('for-each-ref'), readFileSync(join(project.root, 'coentrify.json'), 'utf8')], before);
  assert.deepEqual(left, []);
});

test('a refusal that stands in the copy too is told as the same one, and a gate that passes is asked once', () => {
  withGate('commit-gate', `${refuses('no commit today')}\n`);
  assert.match(project.run('coentrify-update.mjs').output, /no commit today\nAsked again in a scratch copy [^\n]*, the gate refuses for the same reason/);
  project.remove();
  withGate('commit-gate', 'process.exitCode = 0;\n');
  assert.doesNotMatch(project.run('coentrify-update.mjs').output, /Asked again/);
});

test('the copy holds the pages not committed yet and the trunk, whatever branch is checked out', () => {
  const gate = `import { existsSync, readFileSync } from 'node:fs';\nimport { execFileSync } from 'node:child_process';\nconst taken = JSON.parse(readFileSync('coentrify.json', 'utf8')).builders < 2;\nconst heads = execFileSync('git', ['for-each-ref', '--format=%(refname:short)', 'refs/heads'], { encoding: 'utf8' }).split('\\n').filter(Boolean).join(' ');\nconsole.error(taken ? 'taken' : [heads, existsSync('docs/development/features/feat-2.md'), existsSync('docs/film.mp4'), existsSync('docs/node_modules/a/package.json')].join(', ')); process.exitCode = 2;\n`;
  withGate('ready-work-gate', gate, TICKETS, { 'docs/film.mp4': 'large', 'docs/node_modules/a/package.json': '{}' });
  project.git('switch', '-q', '-c', 'update');
  project.git('branch', '-q', 'feat-9');
  project.write('docs/development/features/feat-2.md', LAUNCH);
  assert.match(project.run('coentrify-update.mjs').output, /which has to hold as well:\nmain update, true, false, false/);
});

test('a gate whose call holds a path is asked about that path in the copy', () => {
  const gate = `import { readFileSync } from 'node:fs';\nconst { file_path: path } = JSON.parse(readFileSync(0, 'utf8')).tool_input;\nconsole.error(path.startsWith(process.cwd()) ? 'inside' : 'outside'); process.exitCode = 2;\n`;
  withGate('memory-gate', gate);
  assert.match(project.run('coentrify-update.mjs').output, /\ninside\nAsked again [^\n]*, the gate refuses for the same reason/);
});
