#!/usr/bin/env node
// The Commit Gate: refuses a commit an agent did not gate on its check, as a Claude Code PreToolUse hook on
// Bash.
//
// usage: commit-gate.mjs, with the hook's JSON on standard input
//
// It reads the command and nothing else. It refuses a git commit or a git tag that runs right after a ;, or
// follows a check piped into grep, tail or head anywhere before it, since the pipe hides the check's exit
// code. It refuses a git commit that follows a git add in the same command, since the staged list was not
// read in between. What is quoted, a heredoc body, a command substitution and a comment are ignored, so a
// message with a ; in it passes. A git tag that only lists tags passes. A refusal exits 2 with its reason,
// which Claude Code hands back to the agent.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const REFUSAL =
  "Refused: a commit or tag must hang on the check's exit code with &&, nothing in between. " +
  "Not after a ';', and not after a check piped into grep, tail or head. " +
  'Save the output and the code instead, and read the output: ' +
  '`check >check.log 2>&1; rc=$?; [ $rc -eq 0 ] && git commit ...` (Gate Commits On Exit Codes).';
const STAGING_REFUSAL =
  'Refused: a commit must not follow a git add in the same command. ' +
  'Stage in one command, read the staged list with `git diff --cached --name-status`, ' +
  'and commit in the next (Verify Staging Before Committing).';
const HEREDOC = /^<<-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1/;
const COMMIT = /^\s*(?:\w+=\S+\s+)*git(?:\s+-[cC]\s+\S+)*\s+(commit|tag)\b([\s\S]*)$/;
const ADD = /^\s*(?:\w+=\S+\s+)*git(?:\s+-[cC]\s+\S+)*\s+add\b/;
const TAG_LISTING = /^\s*(?:$|\||-l\b|--list\b|-n\d*\b|--(?:sort|contains|no-contains|merged|no-merged|points-at|format|column)\b)/;
const FILTER_PIPE = /\|\s*(?:grep|egrep|fgrep|tail|head)\b/;
const OPERATORS = /(&&|\|\||;|\n)/;
const QUOTED = 'Q';

function skipDoubleQuoted(text, start) {
  let index = start;
  while (index < text.length) {
    const char = text[index];
    if (char === '\\') {
      index += 2;
    } else if (char === '"') {
      return index + 1;
    } else if (text.startsWith('$(', index)) {
      [, index] = scan(text, index + 2, true);
    } else {
      index += 1;
    }
  }
  return index;
}

// The command with what is quoted, a heredoc body, a command substitution and a comment taken out.
function scan(text, start, insideSubstitution) {
  const out = [];
  let pendingHeredocs = [];
  let index = start;
  while (index < text.length) {
    const char = text[index];
    if (char === "'") {
      const end = text.indexOf("'", index + 1);
      index = end === -1 ? text.length : end + 1;
      out.push(QUOTED);
    } else if (char === '"') {
      index = skipDoubleQuoted(text, index + 1);
      out.push(QUOTED);
    } else if (char === '`') {
      const end = text.indexOf('`', index + 1);
      index = end === -1 ? text.length : end + 1;
      out.push(QUOTED);
    } else if (text.startsWith('$(', index)) {
      [, index] = scan(text, index + 2, true);
      out.push(QUOTED);
    } else if (char === '\\') {
      index += 2;
    } else if (char === '#' && (index === 0 || /\s/.test(text[index - 1]))) {
      const end = text.indexOf('\n', index);
      index = end === -1 ? text.length : end;
    } else if (text.startsWith('<<', index) && !text.startsWith('<<<', index)) {
      const match = text.slice(index).match(HEREDOC);
      if (match) {
        pendingHeredocs.push(match[2]);
        index += match[0].length;
      } else {
        out.push(char);
        index += 1;
      }
    } else if (char === '\n' && pendingHeredocs.length > 0) {
      index += 1;
      for (const delimiter of pendingHeredocs) {
        while (index < text.length) {
          const end = text.indexOf('\n', index);
          const line = end === -1 ? text.slice(index) : text.slice(index, end);
          index = end === -1 ? text.length : end + 1;
          if (line.trim() === delimiter) {
            break;
          }
        }
      }
      pendingHeredocs = [];
      out.push('\n');
    } else if (char === ')' && insideSubstitution) {
      return [out.join(''), index + 1];
    } else {
      out.push(char);
      index += 1;
    }
  }
  return [out.join(''), index];
}

function ungated(command) {
  const parts = scan(command, 0, false)[0].split(OPERATORS);
  const segments = parts.filter((_, index) => index % 2 === 0);
  const operators = parts.filter((_, index) => index % 2 === 1);
  return segments.some((segment, position) => {
    const match = segment.match(COMMIT);
    if (!match || (match[1] === 'tag' && TAG_LISTING.test(match[2]))) {
      return false;
    }
    return (position > 0 && operators[position - 1] === ';') || segments.slice(0, position).some((earlier) => FILTER_PIPE.test(earlier));
  });
}

function unread(command) {
  let added = false;
  for (const segment of scan(command, 0, false)[0].split(OPERATORS)) {
    if (ADD.test(segment)) {
      added = true;
    } else if (added && segment.match(COMMIT)?.[1] === 'commit') {
      return true;
    }
  }
  return false;
}

// The refusals a command earns, none when it is gated.
export function refusals(command) {
  return [...(ungated(command) ? [REFUSAL] : []), ...(unread(command) ? [STAGING_REFUSAL] : [])];
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const found = refusals(payload.tool_input?.command ?? '');
  if (found.length > 0) {
    console.error(found.join('\n'));
    process.exit(2);
  }
}
