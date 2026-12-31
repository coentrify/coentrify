// The cases of the Commit Gate spec on what a command reaches: a commit inside a loop or a script file, a commit that
// skips its hooks, and a folder another agent works in.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const PAGE = { 'readme.md': '# Shop\n' };
let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

function gate(command, { cwd, variables = {}, ...more } = {}) {
  project ??= new Project();
  return project.within({ CLAUDE_PROJECT_DIR: project.root, ...variables }, 'commit-gate.mjs', JSON.stringify({ tool_name: 'Bash', cwd: cwd ?? project.root, tool_input: { command }, ...more }));
}
const passes = (command, options) => {
  const { status, output } = gate(command, options);
  assert.equal(status, 0, `${JSON.stringify(command)}: ${output}`);
};
const refuses = (command, words, options) => {
  const { status, output } = gate(command, options);
  assert.equal(status, 2, `${JSON.stringify(command)} passed`);
  assert.match(output, words, command);
};

test('a commit in the body of a loop or a condition hangs on its check like any other', () => {
  for (const command of ['if npm test; then git commit -m x; fi', 'npm test; rc=$?; if [ $rc -eq 0 ]; then git commit -m x; fi', 'npm test && for f in a b; do git push origin $f; done', 'for i in 1 2 3; do git push origin main && break; sleep 2; done',
    'until git push origin main; do sleep 5; done', 'npm test && { git commit -m x; }', 'npm test && (git commit -m x)', 'git commit -m "if ls; then git commit"', 'case $a in x) npm test && git commit -m x;; esac']) {
    passes(command);
  }
  for (const command of ['npm test; for f in a b; do git push origin $f; done', 'npm test; for f in a\ndo\n  git commit -m x\ndone', 'npm test; { git commit -m x; }', 'npm test; (git commit -m x)', 'npm test; if git commit -m x; then ls; fi',
    'for f in a b; do npm test; git commit -m x; done', 'npm test; ! git commit -m x', 'case $a in x) npm test; git commit -m x;; esac']) {
    refuses(command, /Gate Commits On Exit Codes/);
  }
  refuses('for f in a b; do git add $f && git commit -m x; done', /Verify Staging Before Committing/);
});

test('a wrapper before git, with the value it takes, changes nothing of what the gate says', () => {
  for (const wrapper of ['nice -n 10', 'timeout 60', 'sudo -u me']) {
    passes(`${wrapper} git status`);
    passes(`npm test && ${wrapper} git commit -m x`);
    refuses(`npm test; ${wrapper} git commit -m x`, /Gate Commits On Exit Codes/);
    refuses(`npm test | tail -3; ${wrapper} git push origin main`, /Gate Commits On Exit Codes/);
    refuses(`${wrapper} git add . && git commit -m x`, /Verify Staging Before Committing/);
    refuses(`${wrapper} git stash`, /git stash/);
  }
});

test('a stash refuses wherever it stands, and behind a variable the command sets', () => {
  for (const command of ['for x in 1; do git stash; done', 'if ls; then git stash; fi', '{ git stash; }', '(git stash)', '! git stash', 'x=stash; git $x', 'for x in list pop; do git stash $x; done', 'c="git stash"; $c']) {
    refuses(command, /Parallel Agents/);
  }
  for (const command of ['for x in 1; do git stash list; done', 'x=list; git stash $x', 'x=status; git $x', 'if ls; then git status; fi']) {
    passes(command);
  }
});

test('a git command nobody can read refuses, and says how to write it', () => {
  for (const command of ['git $1', 'g() { git -C app "$@"; }; g status', 'git "$(cat verb)"', 'x=$(cat verb); git $x']) {
    refuses(command, /cannot read which git command[\s\S]*Write the command out/);
  }
  passes('git log $1');
  passes('git -C "$1" status');
});

test('a commit, a push and a merge that skip their hooks refuse, and what only looks like it passes', () => {
  for (const command of ['git commit --no-verify -m x', 'git commit -n -m x', 'git commit -qn -m x', 'git commit -anm x', 'git commit --no-veri -m x', 'git push --no-verify origin main', 'git merge --no-verify side', 'git -c core.hooksPath= commit -m x',
    'git -c core.hooksPath=/dev/null push origin main', 'git -c CORE.HOOKSPATH=x commit -m x', 'git --config-env=core.hooksPath=NONE commit -m x', 'git --config-env core.hooksPath=NONE commit -m x', 'for x in 1; do git commit --no-verify -m x; done',
    'bash -c "git commit -n -m x"', 'git commit --verify --no-verify -m x', 'HUSKY=0 git commit -m x', 'env HUSKY=0 git push origin main', 'export HUSKY=0; ls && git commit -m x',
    'nice -n 10 git commit -n -m x', 'timeout 60 git push --no-verify origin main', 'sudo -u me git commit -n -m x']) {
    refuses(command, /skips[\s\S]*Read the red check/);
  }
  for (const command of ['git push -n origin main', 'git log -n 3', 'git log --no-verify', 'git commit -m "-n"', 'git commit -m -n', 'git commit -m "say --no-verify"', 'git commit -mn', 'git commit --no-verify --verify -m x', 'git commit -m x -- -n',
    'git -c user.name=x commit -m x', 'git config core.hooksPath .githooks', 'git commit --amend --no-edit', 'HUSKY=0 ls', 'git commit -Cn', 'git commit --message -n']) {
    passes(command);
  }
});

test('a commit in a script file the project does not hold refuses, naming the file', () => {
  project = new Project();
  project.commit({ ...PAGE, 'scripts/release.sh': '#!/bin/sh\nnpm test; git push origin main\n' });
  project.write('wait.sh', '#!/bin/sh\nwhile [ "$(load)" -gt 4 ]; do sleep 5; done; git commit -m x\n');
  project.write('tag', '#!/usr/bin/env bash\ngit tag v1\n');
  project.write('push.sh', 'git push origin main\n');
  project.write('stash.sh', 'git stash\n');
  for (const command of ['./wait.sh', 'sh wait.sh', 'bash -e wait.sh', `zsh ${project.root}/wait.sh`, '. ./wait.sh', 'source wait.sh', './tag', 'bash push.sh main', 'npm test && ./wait.sh', 'for x in 1; do ./wait.sh; done', 'bash stash.sh', 'cd scripts && ../wait.sh', 'nohup sh wait.sh &']) {
    refuses(command, /(wait|tag|push|stash)[\s\S]*never in a script/);
  }
  project.write('look.sh', '#!/bin/sh\ngit status\ngit tag -l\ngit push --dry-run\necho "git commit -m x"\n');
  project.write('try.sh', '#!/bin/sh\ncd "$(mktemp -d)" && git init -q\ngit commit -m x --allow-empty\n');
  project.write('build.js', '#!/usr/bin/env node\n// git commit -m x\n');
  project.write('large.sh', `git commit -m x\n${'#'.repeat(200_000)}\n`);
  for (const command of ['./look.sh', 'sh try.sh', './build.js', 'node build.js', 'sh scripts/release.sh', './scripts/release.sh', 'sh gone.sh', 'cat wait.sh', 'chmod +x wait.sh', 'sh large.sh', 'bash scripts', 'bash -c "ls"']) {
    passes(command);
  }
  project.write('scripts/release.sh', '#!/bin/sh\ngit push origin main\n');
  refuses('sh scripts/release.sh', /release\.sh/);
});

test('a branch switched under another agent refuses while its folder holds uncommitted work', () => {
  project = new Project();
  project.commit({ ...PAGE, 'door.js': 'open\n' });
  project.git('worktree', 'add', '-q', '-b', 'feat-1', '.worktrees/one');
  project.git('worktree', 'add', '-q', '-b', 'feat-2', '.worktrees/two');
  project.git('branch', 'side');
  project.write('.worktrees/one/bell.js', 'ring\n');
  const [one, two] = ['one', 'two'].map((name) => `${project.root}/.worktrees/${name}`);
  for (const command of ['git -C .worktrees/one switch side', 'cd .worktrees/one && git checkout side', `cd ${one}; git rebase main`, 'git -C .worktrees/one reset --hard', 'cd .worktrees && cd one && git switch side', '(cd .worktrees/one && git restore .)',
    'git -C .worktrees/one clean -fd', 'd=.worktrees/one; git -C $d switch side', 'for d in two one; do git -C .worktrees/$d switch side; done', 'pushd .worktrees/one && git switch side', `cd "$x"; cd ${one} && git switch side`]) {
    refuses(command, /\.worktrees\/one[\s\S]*feat-1[\s\S]*bell\.js[\s\S]*git worktree add[\s\S]*Parallel Agents/);
  }
  for (const command of ['git -C .worktrees/two switch side', 'git -C .worktrees/one status', 'git -C .worktrees/one switch -h', 'git -C .worktrees/one clean -n', 'git -C .worktrees/one rebase --abort', 'git checkout side', 'cd .worktrees/one && ls', 'git -C "$1" status', 'cd "$x" && git switch side', 'cd "$x" && git -C ../.worktrees/one switch side', 'cd - && git -C ../.worktrees/one switch side']) {
    passes(command);
  }
  passes('git switch side', { cwd: one, agent_id: 'a1', why: 'the agent in its own folder' });
  passes('git switch side', { cwd: one, variables: { CLAUDE_PROJECT_DIR: one } });
  passes(`cd ${one} && git switch side`, { agent_id: 'a1' });
  refuses(`git -C ${one} switch side`, /bell\.js/, { cwd: two, agent_id: 'a2' });
  project.write('door.js', 'shut\n');
  refuses(`git -C ${project.root} checkout side`, /door\.js/, { cwd: two, agent_id: 'a2' });
  const other = new Project();
  other.commit(PAGE).write('note.md', 'x\n');
  passes(`git -C ${other.root} switch -c side`);
  other.remove();
});
