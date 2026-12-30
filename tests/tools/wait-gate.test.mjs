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
  'while read -r suite; do pgrep -f "$suite" || echo "$suite"; done < suites.txt',
];
const UNCAPPED = [
  'until grep -q "scene done" run.log; do sleep 5; done',
  'until [ -s run.log ]; do sleep 5; done',
  "zsh -c 'while ! test -s run.log; do sleep 2; done'",
  "cat > page.md <<'EOF'\nA lamp glows while the room is dark.\nEOF\nuntil [ -s run.log ]; do sleep 5; done",
  "bash <<'EOF'\nuntil [ -s run.log ]; do sleep 5; done\nEOF",
  "cat <<'EOF' | sh\nuntil [ -s run.log ]; do sleep 5; done\nEOF",
  'echo "a <<EOF"\nuntil [ -s run.log ]; do sleep 5; done',
  'echo a # <<EOF\nuntil [ -s run.log ]; do sleep 5; done',
  'x=$((y<<z))\nuntil [ -s run.log ]; do sleep 5; done',
  'while read -r log; do until grep -q ready "$log"; do sleep 5; done; done < logs.txt',
  'tail -f run.log | while read -r line; do echo "$line" | grep -q ready && break; done',
  'while ready=$(cat run.log); do grep -q done run.log && break; done',
];
const PASSES = [
  'pgrep -f vitepress',
  'ps -o pid=,args= -p "$(pgrep -d, -f marker)"',
  "timeout 600 sh -c 'until [ -s run.log ]; do sleep 5; done'",
  'i=0; until grep -q "scene done" run.log || [ $i -ge 120 ]; do i=$((i+1)); sleep 5; done',
  'end=$((SECONDS+600)); until grep -q done run.log || [ $SECONDS -ge $end ]; do sleep 5; done',
  'while read -r line; do echo "$line"; done < runs.txt',
  'git ls-files | while read -r page; do grep -q Related "$page" || echo "$page"; done',
  'while IFS= read -r page; do [ -s "$page" ] || echo "$page"; done < pages.txt',
  "while IFS=$' \\t' read -r page size; do test -s \"$page\" || echo \"$size\"; done < pages.txt",
  'ps aux | grep vitepress',
  'git commit -m "fix: a while loop"',
  "cat > page.md <<'EOF'\nA lamp glows while the room is dark.\nEOF\ngrep -q lamp page.md && echo found",
  "gh issue create --body \"$(cat <<'EOF'\nA lamp glows while the room is dark.\nEOF\n)\" && grep -q lamp page.md",
];

for (const command of REFUSES) {
  test(`refuses ${command}`, () => {
    const result = gate(command);
    assert.equal(result.status, 2);
    assert.match(result.output, /\(Own Ports, Own Processes: Waits\)/);
    assert.match(result.output, /timeout 600 sh -c/);
  });
}

for (const command of PASSES) {
  test(`passes ${command}`, () => {
    const result = gate(command);
    assert.equal(result.status, 0, result.output);
  });
}

for (const command of UNCAPPED) {
  test(`refuses an uncapped wait: ${command}`, () => {
    const result = gate(command);
    assert.equal(result.status, 2);
    assert.match(result.output, /waits on a file with no cap/);
    assert.match(result.output, /\(Own Ports, Own Processes: Waits\)/);
  });
}
