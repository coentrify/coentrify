// Every base script a hook or a commit waits for, run in a project that has grown, each within its limit.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { LAST_WAITING, grownProject } from './grown-project.mjs';

// Wide enough for a loaded machine. A call to git per ticket or per branch misses it by far.
const LIMIT = 5000;
const SCRIPTS = new URL('../../tools/scripts/', import.meta.url);
const MESSAGE = '.git/COMMIT_EDITMSG';

const bash = (command) => ({ tool_name: 'Bash', tool_use_id: 'call-9', tool_input: { command } });
const file = (path) => ({ tool_name: 'Edit', tool_input: { file_path: path } });
const builder = { tool_input: { description: 'builder-1', prompt: `Build ${LAST_WAITING}.` } };
const reply = { last_assistant_message: undefined };

// What each script is given: the hook's input, then its arguments.
const RUNS = {
  'agent-field-reminder': [builder],
  'agent-watch': [builder, '--hook'],
  'anchor-check': [],
  'attribution-check': [undefined, MESSAGE],
  'brief-check': [builder],
  'cause-check': [],
  'chat-options-check': [reply],
  'check-assets': [],
  'cleared-ideas-check': [],
  'coentrify-json-check': [undefined, '--staged'],
  'commit-gate': [bash('npm test && git commit -m "feat: open the door"')],
  'conductor-gate': [file('src/room-1/door-1.js')],
  'greet-check': [reply],
  'image-check': [],
  'kind-check': [],
  'lesson-check': [{}],
  'log-alone-check': [undefined, MESSAGE],
  'logged-message-check': [{}],
  'mended-bugs-check': [undefined, 'branch-1'],
  'memory-gate': [file('src/room-1/door-1.js')],
  'names-check': [],
  'next-work': [],
  'part-tree-check': [],
  'plan-check': [undefined, '--staged'],
  'push-check': [{}],
  'ready-work-gate': [builder, 'hook'],
  'refuse-wrap-up-questions': [{ tool_input: {} }],
  'reload-core-rules': [],
  'steam-store-pack-check': [],
  'ticket-id-check': [undefined, MESSAGE],
  'run-hooks': [bash('npm test'), 'commit-gate.mjs', 'wait-gate.mjs'],
  'trunk-guard': [undefined, 'post-checkout', 'HEAD', 'HEAD', '1'],
  'update-watch': [{}],
  'wait-gate': [bash('npm test')],
  'wiki-address-gate': [bash('npm test')],
  'wiki-link-check': [reply],
  'wiki-page-check': [],
  'work-tags': [undefined, '--staged'],
  'writing-check': [],
};

// The scripts no hook and no commit waits for, or that a run here would tell nothing of.
const LEFT_OUT = {
  'changelog-append': 'writes one entry', 'clean-run': 'runs a suite', 'coentrify-update': 'runs by hand', 'hook-scripts-check': 'reads one hook and the package', 'healing-append': 'writes one entry', 'issue-link': 'runs by hand', lesson: 'writes one entry',
  'log-append': 'writes one entry', 'roll-flavors': 'runs by hand', room: 'waits for room on the machine by design', 'steam-upload-guard': 'reads one ref', 'suite-watch': 'runs in a test suite',
  studio: 'timed on the flow', 'suite-watch-setup': 'runs in a test suite', 'thought-walk': 'runs by hand', 'unlink-missing-standards': 'runs by hand', 'walk-replay': 'runs by hand', 'walk-tally': 'runs by hand',
  'wiki-start': 'starts the wiki', 'world-graph': 'runs by hand',
};

let project;
before(() => {
  project = grownProject();
  project.limit = LIMIT;
  project.write(MESSAGE, `feat: open the door ${LAST_WAITING}\n`);
});
after(() => project?.remove());

test('the flow answers in time in a project that has grown', () => {
  const config = readFileSync(join(project.root, 'coentrify.json'), 'utf8');
  project.write('coentrify.json', config.replace('"tickets"', '"flow"'));
  try {
    for (const [name, input, ...args] of [['next-work'], ['studio'], ['ready-work-gate', JSON.stringify(builder), 'hook']]) {
      const start = Date.now();
      const { output } = project.within({}, `${name}.mjs`, input ?? '', ...args);
      assert.ok(Date.now() - start < LIMIT, `${name} took ${Date.now() - start} ms`);
      assert.ok(!/\n\s+at .*:\d+:\d+/.test(output), output.slice(0, 2000));
    }
  } finally {
    project.write('coentrify.json', config);
  }
});

test('every base script is timed here, or says why not', () => {
  const programs = readdirSync(SCRIPTS).filter((name) => name.endsWith('.mjs') && readFileSync(new URL(name, SCRIPTS), 'utf8').startsWith('#!')).map((name) => name.replace('.mjs', ''));
  assert.deepEqual(programs.filter((name) => !(name in RUNS) && !(name in LEFT_OUT)), []);
});

for (const [name, [input, ...args]] of Object.entries(RUNS)) {
  test(`${name} answers in time in a project that has grown`, () => {
    const payload = input && JSON.stringify({ stop_hook_active: false, session_id: 'session', cwd: project.root, transcript_path: join(project.root, '.git/transcript.jsonl'), last_assistant_message: 'The door opens.', ...input });
    const start = Date.now();
    const { status, output } = project.within({ CLAUDE_PROJECT_DIR: project.root }, `${name}.mjs`, payload ?? '', ...args);
    const time = Date.now() - start;
    assert.ok(status !== null && time < LIMIT, `${name} took ${time} ms, past the limit of ${LIMIT}`);
    assert.ok(!/\n\s+at .*:\d+:\d+/.test(output), output.slice(0, 2000));
  });
}
