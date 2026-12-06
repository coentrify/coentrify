#!/usr/bin/env node
// The Wait Gate: refuses a wait that never ends, a loop that polls a process by pattern or waits on a file with no
// cap, as a Claude Code PreToolUse hook on Bash.
//
// usage: wait-gate.mjs, with the hook's JSON on standard input
//
// It reads the command whole, what is quoted included, so a loop in a shell's -c script, an eval or a command
// substitution is read too. It refuses a while or until loop that runs pgrep with -f, or ps piped into grep,
// since the agent's app runs the loop in a shell whose command line holds the pattern, so the pattern matches
// the loop's own shell and the loop never ends. It also refuses a while or until loop that waits on a file, a
// grep -q or a test of a file such as [ -s run.log ], with no cap: a timeout, a counter or a deadline, since a
// line that never comes keeps the loop waiting for hours. A single pgrep -f outside a loop, and a capped wait
// on a file, pass. A refusal exits 2 with its reason, which Claude Code hands back to the agent.
import { readFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const CAPPED_WAIT = "`timeout 600 sh -c 'until [ -s run.log ]; do sleep 5; done'`";
const REFUSAL =
  'Refused: a loop that polls a process by pattern, with pgrep -f or ps | grep, never ends, ' +
  "since the pattern also matches the loop's own shell. " +
  "Wait for the notice the agent's app gives when the run's command exits, " +
  `or loop on the run's output file with a cap: ${CAPPED_WAIT} (Own Ports, Own Processes).`;
const UNCAPPED_REFUSAL =
  'Refused: a loop that waits on a file with no cap waits for hours when the line never comes. ' +
  `Give the wait a cap, a timeout, a counter or a deadline: ${CAPPED_WAIT}, ` +
  "or wait for the notice the agent's app gives when the run's command exits (Own Ports, Own Processes).";
const LOOP = /(?:^|[\s;&|({'"`])(?:while|until)\s/g;
const LOOP_END = /(?:^|[\s;&|'"`])done\b/;
const PGREP_FULL = /\bpgrep\s+(?:-[\w,]+\s+|--\w[\w-]*\s+)*?(?:-\w*f\w*|--full)\b/;
const PS_GREP = /\bps\b[^\n;&]*\|\s*(?:e|f)?grep\b/;
const FILE_WAIT = /\bgrep\s+(?:-\w+\s+)*-\w*q|\[\[?\s+-[sfe]\s|\btest\s+-[sfe]\s/;
const CAP = /\btimeout\s+\d|\$\(\(\s*\w+\s*\+|\(\(\s*\w+\s*(?:\+\+|\+=)|\s-(?:lt|le|gt|ge)\s|\$SECONDS\b|\bdate\s+\+%s\b/;

// Every loop of the command, from its while or until to its done, or to the end where it has none.
function loops(command) {
  return [...command.matchAll(LOOP)].map((match) => {
    const rest = command.slice(match.index);
    const end = rest.slice(1).search(LOOP_END);
    return end === -1 ? rest : rest.slice(0, end + 6);
  });
}

// The refusals a command earns, none when no loop polls a process by pattern or waits on a file with no cap.
export function refusals(command) {
  const found = loops(command);
  if (found.some((loop) => PGREP_FULL.test(loop) || PS_GREP.test(loop))) {
    return [REFUSAL];
  }
  return found.some((loop) => FILE_WAIT.test(loop)) && !CAP.test(command) ? [UNCAPPED_REFUSAL] : [];
}

if (isEntryPoint(import.meta.url)) {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const found = refusals(payload.tool_input?.command ?? '');
  if (found.length > 0) {
    console.error(found.join('\n'));
    throw new Exit(2);
  }
}
