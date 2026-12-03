// The cases of the Wait Gate spec, run against the base script as Claude Code hands it a command.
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
  return project.hook('wait-gate.mjs', JSON.stringify({ tool_name: 'Bash', tool_input: { command } }));
}

const REFUSES = [
  'until ! pgrep -f "godot --headless"; do sleep 3; done',
  'while pgrep -f run-suite >/dev/null; do sleep 5; done',
  'while pgrep -x -f run-suite; do sleep 5; done',
  'while true; do pgrep -af run-suite || break; sleep 2; done',
  'while ps aux | grep -q run-suite; do sleep 5; done',
  "zsh -c 'until ! pgrep -f run-suite; do sleep 3; done'",
  'eval "while pgrep --full run-suite; do sleep 1; done"',
  'echo "$(until ! pgrep -f run-suite; do sleep 1; done)"',
];
const PASSES = [
  'pgrep -f vitepress',
  'ps -o pid=,args= -p "$(pgrep -d, -f marker)"',
  'until [ -s run.log ]; do sleep 5; done',
  'while read -r line; do echo "$line"; done < runs.txt',
  'ps aux | grep vitepress',
  'git commit -m "fix: a while loop"',
];

for (const command of REFUSES) {
  test(`refuses ${command}`, () => {
    const result = gate(command);
    assert.equal(result.status, 2);
    assert.match(result.output, /\(Own Ports, Own Processes\)/);
    assert.match(result.output, /until \[ -s run\.log \]/);
  });
}

for (const command of PASSES) {
  test(`passes ${command}`, () => {
    const result = gate(command);
    assert.equal(result.status, 0, result.output);
  });
}
