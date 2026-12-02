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
];
const REFUSES = [
  'npm test; git commit -m x',
  'npm test | tail -3 && git commit -m x',
  'npm test | tail -3; rc=$?; [ $rc -eq 0 ] && git commit -m x',
  'git add a && git commit -m x',
  'ls; git tag v1',
];

for (const command of PASSES) {
  test(`${JSON.stringify(command)} passes`, () => assert.equal(gate(command), 0));
}
for (const command of REFUSES) {
  test(`${JSON.stringify(command)} refuses`, () => assert.equal(gate(command), 2));
}
