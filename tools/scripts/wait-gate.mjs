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
// line that never comes keeps the loop waiting for hours. A loop on a read ends with its input, so what its body
// greps is no wait, unless tail -f feeds it, whose input never ends. A single pgrep -f outside a loop, and a capped wait
// on a file, pass. A heredoc's text is left out, since it is a page's prose, unless the line that opens the
// heredoc names a shell, before the heredoc or after it, such as cat <<'EOF' | sh, which runs the text. Two
// angle brackets in quotes, a comment or arithmetic open no heredoc. A refusal exits 2 with its reason, which
// Claude Code hands back to the agent.
import { readFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { hookInput } from './as-hook.mjs';
import { Exit } from './exit.mjs';

const CAPPED_WAIT = "`timeout 600 sh -c 'until [ -s run.log ]; do sleep 5; done'`";
const REFUSAL =
  'Refused: a loop that polls a process by pattern, with pgrep -f or ps | grep, never ends, ' +
  "since the pattern also matches the loop's own shell. " +
  "Wait for the notice the agent's app gives when the run's command exits, " +
  `or loop on the run's output file with a cap: ${CAPPED_WAIT} (Own Ports, Own Processes: Waits).`;
const UNCAPPED_REFUSAL =
  'Refused: a loop that waits on a file with no cap waits for hours when the line never comes. ' +
  `Give the wait a cap, a timeout, a counter or a deadline: ${CAPPED_WAIT}, ` +
  "or wait for the notice the agent's app gives when the run's command exits (Own Ports, Own Processes: Waits).";
const LOOP = /(?:^|[\s;&|({'"`])(?:while|until)\s/g;
const LOOP_END = /(?:^|[\s;&|'"`])done\b/;
const PGREP_FULL = /\bpgrep\s+(?:-[\w,]+\s+|--\w[\w-]*\s+)*?(?:-\w*f\w*|--full)\b/;
const PS_GREP = /\bps\b[^\n;&]*\|\s*(?:e|f)?grep\b/;
const FILE_WAIT = /\bgrep\s+(?:-\w+\s+)*-\w*q|\[\[?\s+-[sfe]\s|\btest\s+-[sfe]\s/;
const READS_INPUT = /^\W?while\s+(?:IFS=(?:'[^']*'|"[^"]*"|\S)*\s+)?read\b/;
const ENDLESS_INPUT = /\btail\s+(?:-\S+\s+)*(?:-\w*[fF]|--follow)\b/;
const HEREDOC = /^<<-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1/;
const SHELL = /(?:^|[\s;&|(])(?:\S*\/)?(?:ba|z|da|k|fi)?sh(?:\s|$)|\beval\b/;
const CAP = /\btimeout\s+\d|\$\(\(\s*\w+\s*\+|\(\(\s*\w+\s*(?:\+\+|\+=)|\s-(?:lt|le|gt|ge)\s|\$SECONDS\b|\bdate\s+\+%s\b/;

// The end of the arithmetic that opens at the index, $(( or ((, past its closing )).
function arithmeticEnd(command, index) {
  let depth = 0;
  for (let at = index; at < command.length; at += 1) {
    if (command[at] === '(') {
      depth += 1;
    } else if (command[at] === ')' && (depth -= 1) === 0) {
      return at + 1;
    }
  }
  return command.length;
}

// The command with the text of each heredoc left out, unless the line that opens it names a shell. A command
// substitution inside double quotes is read unquoted, as the shell reads it, so a heredoc it opens is found.
export function withoutProse(command) {
  const out = [];
  let quote = null;
  const outer = [];
  let depth = 0;
  let lineStart = 0;
  let pending = [];
  let index = 0;
  while (index < command.length) {
    const char = command[index];
    if (quote === '"' && command.startsWith('$(', index) && !command.startsWith('$((', index)) {
      outer.push({ quote, depth });
      quote = null;
      depth = 0;
      out.push('$(');
      index += 2;
    } else if (quote) {
      if (char === '\\' && quote === '"') {
        out.push(command.slice(index, index + 2));
        index += 2;
        continue;
      }
      quote = char === quote ? null : quote;
      out.push(char);
      index += 1;
    } else if (outer.length > 0 && (char === '(' || char === ')')) {
      depth += char === '(' ? 1 : -1;
      if (depth < 0) {
        ({ quote, depth } = outer.pop());
      }
      out.push(char);
      index += 1;
    } else if (char === "'" || char === '"' || char === '`') {
      quote = char;
      out.push(char);
      index += 1;
    } else if (char === '\\') {
      out.push(command.slice(index, index + 2));
      index += 2;
    } else if (char === '#' && (index === 0 || /\s/.test(command[index - 1]))) {
      const end = command.indexOf('\n', index);
      const stop = end === -1 ? command.length : end;
      out.push(command.slice(index, stop));
      index = stop;
    } else if (command.startsWith('$((', index) || command.startsWith('((', index)) {
      const stop = arithmeticEnd(command, index);
      out.push(command.slice(index, stop));
      index = stop;
    } else if (command.startsWith('<<', index) && !command.startsWith('<<<', index) && HEREDOC.test(command.slice(index))) {
      const match = command.slice(index).match(HEREDOC);
      const lineEnd = command.indexOf('\n', index);
      const opening = command.slice(lineStart, lineEnd === -1 ? command.length : lineEnd);
      pending.push({ delimiter: match[2], run: SHELL.test(opening.replace(match[0], ' ')) });
      out.push(match[0]);
      index += match[0].length;
    } else if (char === '\n') {
      out.push(char);
      index += 1;
      for (const { delimiter, run } of pending) {
        while (index < command.length) {
          const end = command.indexOf('\n', index);
          const stop = end === -1 ? command.length : end + 1;
          const line = command.slice(index, end === -1 ? command.length : end);
          if (run) {
            out.push(command.slice(index, stop));
          }
          index = stop;
          if (line.trim() === delimiter) {
            break;
          }
        }
      }
      pending = [];
      lineStart = index;
    } else {
      out.push(char);
      index += 1;
    }
  }
  return out.join('');
}

// Every loop of the command, from its while or until to its done, or to the end where it has none.
function loops(command) {
  return [...command.matchAll(LOOP)].map((match) => {
    const rest = command.slice(match.index);
    const end = rest.slice(1).search(LOOP_END);
    return end === -1 ? rest : rest.slice(0, end + 6);
  });
}

// The refusals a command earns, none when no loop polls a process by pattern or waits on a file with no cap.
export function refusals(whole) {
  const command = withoutProse(whole);
  const found = loops(command);
  if (found.some((loop) => PGREP_FULL.test(loop) || PS_GREP.test(loop))) {
    return [REFUSAL];
  }
  const waits = found.filter((loop) => !READS_INPUT.test(loop) || ENDLESS_INPUT.test(command));
  return waits.some((loop) => FILE_WAIT.test(loop)) && !CAP.test(command) ? [UNCAPPED_REFUSAL] : [];
}

if (isEntryPoint(import.meta.url)) {
  const payload = JSON.parse(hookInput() || '{}');
  const found = refusals(payload.tool_input?.command ?? '');
  if (found.length > 0) {
    console.error(found.join('\n'));
    throw new Exit(2);
  }
}
