#!/usr/bin/env node
// The Wait Gate: refuses a loop that polls a process by pattern, as a Claude Code PreToolUse hook on Bash.
//
// usage: wait-gate.mjs, with the hook's JSON on standard input
//
// It reads the command whole, what is quoted included, so a loop in a shell's -c script, an eval or a command
// substitution is read too. It refuses a while or until loop that runs pgrep with -f, or ps piped into grep,
// since the agent's app runs the loop in a shell whose command line holds the pattern, so the pattern matches
// the loop's own shell and the loop never ends. A single pgrep -f outside a loop, and a loop on a file test,
// pass. A refusal exits 2 with its reason, which Claude Code hands back to the agent.
import { readFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';

const REFUSAL =
  'Refused: a loop that polls a process by pattern, with pgrep -f or ps | grep, never ends, ' +
  "since the pattern also matches the loop's own shell. " +
  "Wait for the notice the agent's app gives when the run's command exits, " +
  "or loop on the run's output file: `until [ -s run.log ]; do sleep 5; done` (Own Ports, Own Processes).";
const LOOP = /(?:^|[\s;&|({'"`])(?:while|until)\s/g;
const LOOP_END = /(?:^|[\s;&|'"`])done\b/;
const PGREP_FULL = /\bpgrep\s+(?:-[\w,]+\s+|--\w[\w-]*\s+)*?(?:-\w*f\w*|--full)\b/;
const PS_GREP = /\bps\b[^\n;&]*\|\s*(?:e|f)?grep\b/;

// Every loop of the command, from its while or until to its done, or to the end where it has none.
function loops(command) {
  return [...command.matchAll(LOOP)].map((match) => {
    const rest = command.slice(match.index);
    const end = rest.slice(1).search(LOOP_END);
    return end === -1 ? rest : rest.slice(0, end + 6);
  });
}

// The refusals a command earns, none when no loop polls a process by pattern.
export function refusals(command) {
  return loops(command).some((loop) => PGREP_FULL.test(loop) || PS_GREP.test(loop)) ? [REFUSAL] : [];
}

if (isEntryPoint(import.meta.url)) {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const found = refusals(payload.tool_input?.command ?? '');
  if (found.length > 0) {
    console.error(found.join('\n'));
    process.exit(2);
  }
}
