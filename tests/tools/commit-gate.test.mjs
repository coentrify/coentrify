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
