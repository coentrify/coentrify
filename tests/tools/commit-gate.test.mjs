// The cases of the Commit Gate spec, run against the base script as Claude Code hands it a command.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

function gate(command) {
  project ??= new Project();
  return project.hook('commit-gate.mjs', JSON.stringify({ tool_name: 'Bash', tool_input: { command } })).status;
}

const PASSES = [
  'npm test && git commit -m x',
  'npm test >check.log 2>&1; rc=$?; [ $rc -eq 0 ] && git commit -m x',
  'git commit -m "a; b"',
  "git commit -F - <<'EOF'\nfix: a; b\nEOF",
  'ls',
  'ls; git tag -l',
  'ls; git tag | sort',
  'ls; git tag --sort=-v:refname',
  'npm test && git push origin main',
  'ls; git push --delete origin side',
  'ls; git push --dry-run origin main',
  'npm test; echo git push',
  'git add -- docs/a.md b.md && git diff --cached --name-status && git commit -m "docs: a" -- b.md docs/a.md',
  'git add -- docs/a.md && git commit -m x -- docs/a.md',
];
const REFUSES = [
  'npm test; git commit -m x',
  'npm test | tail -3 && git commit -m x',
  'npm test | tail -3; rc=$?; [ $rc -eq 0 ] && git commit -m x',
  'git add a && git commit -m x',
  'git add -- a && git commit -m x',
  'git add -- a b && git commit -m x -- a',
  'git add -- docs/ && git commit -m x -- docs/',
  'git add -- "*.md" && git commit -m x -- "*.md"',
  'git add -- . && git commit -m x -- .',
  'git add -A -- a && git commit -m x -- a',
  'git add -- a; git commit -m x -- a',
  'git add -- a || true && git commit -m x -- a',
  'ls; git tag v1',
  'npm test; git push origin main',
  'npm test | tail -3 && git push origin main',
  'npm test; git -C app push',
];

for (const command of PASSES) {
  test(`${JSON.stringify(command)} passes`, () => assert.equal(gate(command), 0));
}
for (const command of REFUSES) {
  test(`${JSON.stringify(command)} refuses`, () => assert.equal(gate(command), 2));
}

const STASHES = [
  'git stash',
  'git stash pop',
  'git -C x stash push',
  'bash -c "git stash"',
  'eval git stash',
  'echo "$(git stash)"',
  'env GIT_DIR=.git git stash',
  "bash <<'EOF'\ngit stash\nEOF",
];
const STASH_READS = [
  'git stash list',
  'git stash show -p stash@{0}',
  'echo git stash',
  'grep -rn "git stash" docs',
  'git commit -m "no git stash"',
  "git commit -F - <<'EOF'\nfix: never git stash\nEOF",
  "gh issue create --body \"$(cat <<'EOF'\nNever run git stash.\nEOF\n)\"",
];

for (const command of STASHES) {
  test(`${JSON.stringify(command)} refuses as a stash, naming the fix`, () => {
    project = new Project();
    const result = project.hook('commit-gate.mjs', JSON.stringify({ tool_name: 'Bash', tool_input: { command } }));
    assert.equal(result.status, 2);
    assert.match(result.output, /git show <rev>:<path>.*git worktree add <scratch folder> <rev>.*\(Parallel Agents\)/);
  });
}
for (const command of STASH_READS) {
  test(`${JSON.stringify(command)} passes the stash rule`, () => assert.equal(gate(command), 0));
}

const AUTOSTASHES = [
  'git rebase --autostash main',
  'git pull --rebase --autostash',
  'git merge --autostash side',
  'git rebase --no-autostash --autostash main',
  'git -c rebase.autoStash=true rebase main',
  'git -c merge.autostash merge side',
  'git --config-env rebase.autoStash=STASH rebase main',
  'bash -c "git pull --autostash"',
  'git config rebase.autoStash true',
  'git config --global merge.autostash yes',
  'git config set rebase.autostash true',
];
const AUTOSTASH_PASSES = [
  'git rebase main',
  'git rebase --autostash --no-autostash main',
  'git -c rebase.autoStash=false rebase main',
  'git config --get rebase.autostash',
  'git config get rebase.autostash',
  'git config rebase.autostash',
  'git config --unset rebase.autostash',
  'git config --unset-all rebase.autostash true',
  'git config get --value=true rebase.autostash',
  'git config rebase.autostash false',
  'echo git rebase --autostash',
  'git commit -m "never rebase --autostash"',
];

for (const command of AUTOSTASHES) {
  test(`${JSON.stringify(command)} refuses as an autostash, naming the fix`, () => {
    project = new Project();
    const result = project.hook('commit-gate.mjs', JSON.stringify({ tool_name: 'Bash', tool_input: { command } }));
    assert.equal(result.status, 2);
    assert.match(result.output, /autostash.*clean tree.*--no-autostash.*\(Parallel Agents\)/);
  });
}
for (const command of AUTOSTASH_PASSES) {
  test(`${JSON.stringify(command)} passes the autostash rule`, () => assert.equal(gate(command), 0));
}

test('in a checkout whose config turns autostash on, a rebase, a pull and a merge refuse, and --no-autostash, a false -c and --continue pass', () => {
  project = new Project();
  project.git('config', 'rebase.autoStash', 'true');
  assert.equal(gate('git rebase main'), 2);
  assert.equal(gate('git pull'), 2);
  assert.equal(gate('git merge side'), 0);
  assert.equal(gate('git rebase --no-autostash main'), 0);
  assert.equal(gate('git -c rebase.autostash=false rebase main'), 0);
  assert.equal(gate('git rebase --continue'), 0);
  project.git('config', 'merge.autostash', 'on');
  assert.equal(gate('git merge side'), 2);
  assert.equal(gate('git merge --abort'), 0);
});

test("a checkout's config is read in the hook input's cwd, and in a -C folder", () => {
  project = new Project();
  const other = new Project();
  try {
    other.git('config', 'rebase.autostash', 'true');
    const from = (command, cwd) => project.hook('commit-gate.mjs', JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd })).status;
    assert.equal(from('git rebase main', other.root), 2);
    assert.equal(from('git rebase main', project.root), 0);
    assert.equal(from(`git -C ${other.root} rebase main`, project.root), 2);
  } finally {
    other.remove();
  }
});

test('a commit sent in one batch after a call that changes something refuses, and one sent alone passes', () => {
  project = new Project();
  const call = (id, message, name, input) => ({ type: 'assistant', message: { id: message, content: [{ type: 'tool_use', id, name, input }] } });
  const result = (id) => ({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, content: 'ok' }] } });
  const add = call('a', 'one', 'Bash', { command: 'git add -- a' });
  const commit = 'git commit -m x';
  const sent = (entries, { command = commit, id = 'c' } = {}) => {
    project.write('.git/transcript.jsonl', `${entries.map((entry) => JSON.stringify(entry)).join('\n')}\n{"cut`);
    return project.hook('commit-gate.mjs', JSON.stringify({ tool_name: 'Bash', tool_use_id: id, transcript_path: `${project.root}/.git/transcript.jsonl`, tool_input: { command } }));
  };
  const own = call('c', 'one', 'Bash', { command: commit });
  const refused = sent([add, own]);
  assert.equal(refused.status, 2);
  assert.match(refused.output, /one batch.*Gate Commits On Exit Codes/);
  assert.equal(sent([add]).status, 0);
  assert.equal(sent([add, own, result('a')]).status, 2);
  assert.equal(sent([call('a', 'one', 'Edit', { file_path: 'a' }), own]).status, 2);
  assert.equal(sent([add, result('a'), call('c', 'two', 'Bash', { command: commit })]).status, 0);
  assert.equal(sent([add, result('a')]).status, 0);
  assert.equal(sent([own, call('b', 'one', 'Bash', { command: 'ls' })]).status, 0);
  assert.equal(sent([call('a', 'one', 'Read', { file_path: 'a' }), own]).status, 0);
  assert.equal(sent([add, call('c', 'one', 'Bash', { command: 'ls' })], { command: 'ls' }).status, 0);
  assert.equal(sent([add, call('c', 'one', 'Bash', { command: 'git tag -l' })], { command: 'git tag -l' }).status, 0);
});

test('an issue at the source is created in a command of its own, after the answers before it were read', () => {
  project = new Project({ source: 'https://github.com/acme/rules' });
  const run = (command, entries = []) => {
    project.write('.git/transcript.jsonl', entries.map((entry) => `${JSON.stringify(entry)}\n`).join(''));
    return project.hook('commit-gate.mjs', JSON.stringify({ tool_name: 'Bash', tool_use_id: 'c', transcript_path: `${project.root}/.git/transcript.jsonl`, tool_input: { command } }));
  };
  const create = 'gh issue create -R acme/rules --title "A; b" --body-file draft.md';
  for (const alone of [create, `cd docs && ${create}`, 'gh issue create --repo=acme/rules --body "$(cat <<\'EOF\'\na; b\nEOF\n)"', 'cat draft.md | gh issue create -R acme/rules -F -',
    'grep -rn lamp standards; gh issue create -R acme/shop -t x', 'grep -rn lamp standards; gh issue list -R acme/rules', 'ls; gh api repos/acme/rules/issues/12/comments -f body=x', 'ls; gh api repos/acme/rules/issues']) {
    assert.equal(run(alone).status, 0, alone);
  }
  for (const together of [`grep -rn lamp standards; ${create}`, `grep -rn lamp standards && ${create}`, `gh issue list -R acme/rules\n${create}`, 'ls; gh api repos/acme/rules/issues -f title=x', 'ls && gh api -X POST /repos/acme/rules/issues --input draft.json']) {
    const refused = run(together);
    assert.equal(refused.status, 2, together);
    assert.match(refused.output, /File A Change With Coentrify/);
  }
  const call = (id, name) => ({ type: 'assistant', message: { id: 'one', content: [{ type: 'tool_use', id, name, input: {} }] } });
  assert.equal(run(create, [call('b', 'Grep'), call('c', 'Bash')]).status, 2, 'a search in the same batch');
  assert.equal(run(create, [call('c', 'Bash')]).status, 0);
});
