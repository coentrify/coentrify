#!/usr/bin/env node
// The Commit Gate: refuses a commit an agent did not gate on its check, as a Claude Code PreToolUse hook on
// Bash.
//
// usage: commit-gate.mjs, with the hook's JSON on standard input
//
// It reads the command, and for a commit or a tag the transcript the JSON names. It refuses a commit sent in one
// batch after a call that can change something, since that call's result was not read. It refuses a git commit, a git tag or a git push that runs right after a ;, or
// follows a check piped into grep, tail or head anywhere before it, since the pipe hides the check's exit
// code. A command in the body of a condition hangs on its condition, one in a loop on what the loop hangs on, and one in a
// case on its pattern. It refuses a git commit that follows a git add in the same command, since the staged list was not
// read in between, apart from one form: git add -- <paths> && ... && git commit ... -- <paths>, the same plain
// paths in both, joined by && alone, which commits only what it stages and stops at a bad pathspec. What is quoted, a heredoc body, a command substitution and a comment are ignored, so a
// message with a ; in it passes. A git tag that only lists tags passes. It also refuses a git stash, apart from
// git stash list and git stash show, since a stash takes every uncommitted edit in the tree, another agent's
// included. For the stash it reads the simple commands the command runs, a shell's -c script, an eval and a
// command substitution included, so a command that only names a stash, such as an echo, a grep or a commit
// message, passes. It refuses the same stash made by autostash: --autostash on a git rebase, pull or merge, the
// last of --autostash and --no-autostash deciding, rebase.autoStash or merge.autoStash turned on by -c or
// --config-env, a git config that sets either key to anything but a false value, and a rebase, pull or merge in
// a checkout whose config turns either key on, unless it passes --no-autostash or -c with the key false. A
// rebase's or a merge's --continue, --abort, --skip and --quit make no new stash and pass. It refuses a command that
// creates an issue at the source coentrify.json names, by gh issue create or by gh api, after any other command, and one
// sent in one batch after any other call, since the search that was to come before it was not read. A cd and a variable
// set before it pass. It refuses a commit, a merge or a push that skips the repository's hooks, a git command whose name
// only the run knows, a script file git does not hold that makes a commit, a tag, a push or a stash, and a branch switched
// or a tree reset in another agent's worktree that holds uncommitted work (git-commands.mjs). A refusal exits 2 with its reason, which Claude Code hands back to the agent.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { asHook } from './as-hook.mjs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';
import { TAG_LISTING, foldersOfOthers, gitParts, hasUnreadGit, scriptsThatCommit, skipsHooks } from './git-commands.mjs';
import { entriesFromEnd } from './transcript.mjs';
import { programWords, simpleCommands } from './shell-words.mjs';

const REFUSAL =
  "Refused: a commit, a tag or a push must hang on the check's exit code with &&, nothing in between. " +
  "Not after a ';', and not after a check piped into grep, tail or head. " +
  'Save the output and the code instead, and read the output: ' +
  '`check >check.log 2>&1; rc=$?; [ $rc -eq 0 ] && git commit ...` (Gate Commits On Exit Codes).';
const STAGING_REFUSAL =
  'Refused: a commit follows a git add in the same command, outside the one form that commits only what it stages. ' +
  'Name the same plain paths after -- in both, joined by &&: ' +
  '`git add -- a b && git diff --cached --name-status && git commit -m ... -- a b`. ' +
  'Or stage in one command, read the staged list with `git diff --cached --name-status`, ' +
  'and commit in the next (Verify Staging Before Committing).';
const BATCH_REFUSAL =
  'Refused: this commit went out in one batch with a call before it, whose result nobody has read yet, so it would commit whatever that call left. ' +
  'Read the result first and send the commit on its own, or join the two with && in one command (Gate Commits On Exit Codes).';
const STASH_REFUSAL =
  "Refused: git stash takes every uncommitted edit in the tree, another agent's included, and a conflict on its pop loses them. " +
  'Read a file as a commit holds it with `git show <rev>:<path>`, ' +
  'or a whole state with `git worktree add <scratch folder> <rev>`, removed after (Parallel Agents).';
const AUTOSTASH_REFUSAL =
  "Refused: autostash stashes every uncommitted edit in the tree, another agent's included, and a conflict on its pop loses them. " +
  'Commit the change first, or set it aside in a scratch worktree, and run the rebase, pull or merge on a clean tree, ' +
  'with --no-autostash where the config turns autostash on (Parallel Agents).';
const ISSUE_REFUSAL =
  'Refused: an issue at the source is public the moment it is created, and what ran before it in this command or this batch has not been read. ' +
  'Search the open issues and the installed standards first, read both answers, and create the issue in a command of its own (File A Change With Coentrify).';
const HIDDEN_REFUSAL =
  'Refused: this gate cannot read which git command runs here, since a variable or a substitution stands in its place. ' +
  'Write the command out, such as `git status`, with the variable among its arguments (Gate Commits On Exit Codes: Scripts And Hooks).';
const SKIP_REFUSAL =
  "Refused: this skips the repository's own checks, by --no-verify, a changed core.hooksPath or HUSKY=0, so whatever they would have stopped lands. " +
  'Read the red check and mend what it names. Where the check itself is wrong, say so to the conductor or the director, and leave the commit out until it is mended (Gate Commits On Exit Codes: Scripts And Hooks).';
const scriptRefusal = ({ file, made }) =>
  `Refused: ${file} runs git ${made} itself, where neither this gate nor the person reading the command sees it. ` +
  'A commit, a tag, a push and a stash stand in the command, never in a script: run what the script prepares or waits for, read its result, and send the git command in a call of its own (Gate Commits On Exit Codes: Scripts And Hooks).';
const folderRefusal = ({ root, branch, files }) =>
  `Refused: ${root} is on ${branch} and holds work nobody committed: ${files}. Another agent may be at work there, and this would take its branch or its files away. ` +
  'Make a folder of your own with `git worktree add <folder> <branch>`, or, where the work is yours, commit it first (Parallel Agents).';
const CONFIG = 'coentrify.json';
const GH_FIELDS = new Set(['-f', '-F', '--field', '--raw-field', '--input']);
const GH_CREATES = new Set(['create', 'new']);
const CREATES_ISSUE = /\bgh\s[\s\S]*\b(?:issue\s[\s\S]*\b(?:create|new)\b|api\b[\s\S]*(?:\s(?:-f|-F|--field|--raw-field|--input)\b|\bPOST\b))/;
const PREPARES = /^\s*(?:(?:cd|export|set)\b|\w+=\S*\s*$|$)/;
const REPOSITORY = /^(?:.*github\.com[/:])?([^/\s]+\/[^/\s]+?)(?:\.git)?\/?$/;
const CHANGING_TOOLS = new Set(['Bash', 'Edit', 'MultiEdit', 'Write', 'NotebookEdit']);
const AUTOSTASH_KEYS = new Set(['rebase.autostash', 'merge.autostash']);
const AUTOSTASH_COMMANDS = new Set(['rebase', 'pull', 'merge']);
const NO_NEW_STASH = new Set(['--continue', '--abort', '--skip', '--quit', '--edit-todo', '--show-current-patch']);
const FALSE_VALUES = new Set(['false', 'no', 'off', '0', '']);
const CONFIG_READS = new Set(['get', 'unset', 'list', 'edit', 'rename-section', 'remove-section', '--get', '--get-all', '--get-regexp', '--get-urlmatch', '--get-color', '--get-colorbool', '--unset', '--unset-all', '--list', '-l', '--edit', '-e', '--rename-section', '--remove-section']);
const CONFIG_OPTIONS_WITH_VALUE = new Set(['-f', '--file', '--blob', '--type', '--default', '--comment', '--value']);
const STASH_READS = new Set(['list', 'show']);
const HEREDOC = /^<<-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1/;
const COMMIT = /^\s*(?:\w+=\S+\s+)*git(?:\s+-[cC]\s+\S+)*\s+(commit|tag|push)\b([\s\S]*)$/;
const ADD = /^\s*(?:\w+=\S+\s+)*git(?:\s+-[cC]\s+\S+)*\s+add\b/;
const PLAIN_ADD = /^\s*git\s+add\s+--\s+(.+?)\s*$/;
const AFTER_DASHES = /\s--\s+(.+?)\s*$/;
const PLAIN_PATH = /^[\w@+.-][\w@+./-]*$/;
// A push that sends no commit.
const PUSH_WITHOUT_COMMITS = /\s(?:--delete|-d|--dry-run|-n)\b/;
// What opens the body of a condition, a loop, a case, a group, a subshell or a function, before the first command in it.
const OPENING = /^\s*(\(|(?:function\s+)?[\w-]+\s*\(\)|(?:if|then|elif|else|while|until|for|select|do|case|!|\{)(?=[\s(]|$))\s*/;
const HANGS_ON_CONDITION = new Set(['then', 'elif', 'else']);
const LOOPS = new Set(['while', 'until', 'for', 'select']);
const CASE_HEAD = /^[\s\S]*?\sin(?=\s|$)/;
const CASE_PATTERN = /^\s*\(?[^()]*\)\s*/;
const CASE_END = /^\s*esac\b/;
const FILTER_PIPE = /\|\s*(?:grep|egrep|fgrep|tail|head)\b/;
const OPERATORS = /(&&|\|\||;|\n)/;
const QUOTED = '"Q"';
const MAY_COMMIT = /\bgit\b[\s\S]*\b(?:commit|tag|push|stash|rebase|pull|merge)\b/;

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

// The segments of a command between its operators, past the words that open a body, each with the operator it hangs on:
// what follows a then hangs on its condition, the body of a loop on what the loop hangs on, and an arm of a case on its pattern.
function segmentsOf(command) {
  const parts = scan(command, 0, false)[0].split(OPERATORS);
  const segments = [];
  const loops = [];
  let cases = 0;
  let isArm = false;
  let carried;
  for (let index = 0; index < parts.length; index += 2) {
    let text = parts[index];
    let operator = carried ?? parts[index - 1];
    carried = undefined;
    if (cases > 0 && CASE_END.test(text)) {
      cases -= 1;
      isArm = false;
    }
    let opening = text.match(OPENING);
    while (opening || (isArm && CASE_PATTERN.test(text))) {
      if (isArm) {
        text = text.replace(CASE_PATTERN, '');
        operator = '&&';
        isArm = false;
      } else {
        const [all, word] = opening;
        text = text.slice(all.length);
        operator = HANGS_ON_CONDITION.has(word) ? '&&' : word === 'do' ? loops.pop() : operator;
        if (LOOPS.has(word)) {
          loops.push(operator);
        }
        if (word === 'case') {
          text = text.replace(CASE_HEAD, '');
          cases += 1;
          isArm = true;
        }
      }
      carried = text.trim() === '' ? operator : undefined;
      opening = isArm ? null : text.match(OPENING);
    }
    isArm ||= cases > 0 && text.trim() === '' && parts[index - 1] === ';' && parts[index + 1] === ';';
    segments.push({ text: text.replace(/[\s)]+$/, ''), operator });
  }
  return segments;
}

// A segment's text past a wrapper before its program, such as timeout 60.
const unwrapped = (text) => programWords(text.trim().split(/\s+/)).join(' ');

function ungated(command) {
  const segments = segmentsOf(command);
  return segments.some(({ text, operator }, position) => {
    const match = unwrapped(text).match(COMMIT);
    if (!match || (match[1] === 'tag' && TAG_LISTING.test(match[2])) || (match[1] === 'push' && PUSH_WITHOUT_COMMITS.test(match[2]))) {
      return false;
    }
    return operator === ';' || segments.slice(0, position).some((earlier) => FILTER_PIPE.test(earlier.text));
  });
}

// The plain paths a segment names after its --, or undefined where one is quoted, a glob, a folder or a dot,
// which could stage more than its name says.
function plainPaths(list) {
  const paths = list.split(/\s+/);
  const plain = paths.every((path) => PLAIN_PATH.test(path) && !path.endsWith('/') && path !== '.' && path !== '..' && !path.includes('..'));
  return plain ? paths : undefined;
}

// Whether a commit names after its -- exactly the plain paths its add named, so it commits only what it
// staged, whatever else stands in the index.
function samePaths(added, commit) {
  const list = commit.match(AFTER_DASHES)?.[1];
  const committed = list === undefined ? undefined : plainPaths(list);
  return added !== undefined && committed !== undefined && added.length === committed.length && added.every((path) => committed.includes(path));
}

function unread(command) {
  let added = false;
  let addedPaths;
  for (const { text, operator } of segmentsOf(command)) {
    if (operator !== '&&') {
      addedPaths = undefined;
    }
    if (ADD.test(unwrapped(text))) {
      const list = added ? undefined : text.match(PLAIN_ADD)?.[1];
      addedPaths = list === undefined ? undefined : plainPaths(list);
      added = true;
    } else if (added && unwrapped(text).match(COMMIT)?.[1] === 'commit' && !samePaths(addedPaths, text)) {
      return true;
    }
  }
  return false;
}

// Whether the command runs a git stash that changes the tree: git, past its global options, with stash as its
// subcommand and anything but list or show after it.
function stashes(command) {
  return simpleCommands(command).some((words) => {
    const [subcommand, action] = gitParts(words)?.command ?? [];
    return subcommand === 'stash' && !STASH_READS.has(action);
  });
}

// What a -c or --config-env does to the autostash keys a command reads: true, false, or undefined where it
// names none.
function overridden(options, keys) {
  let found;
  for (const [option, setting] of options) {
    const [key, ...value] = setting.split('=');
    if (keys.has(key.toLowerCase())) {
      found = option === '--config-env' ? true : value.length === 0 || !FALSE_VALUES.has(value.join('=').toLowerCase());
    }
  }
  return found;
}

// Whether the checkout's config turns one of the keys on, read in the folder the command runs in.
function configured(folder, keys) {
  return [...keys].some((key) => {
    const result = spawnSync('git', ['config', '--type=bool', '--get', key], { cwd: folder, encoding: 'utf8' });
    return result.status === 0 && result.stdout.trim() === 'true';
  });
}

// Whether a git config sets an autostash key to anything but a false value.
function setsAutostash(words) {
  const plain = [];
  for (let at = 0; at < words.length; at += 1) {
    if (CONFIG_READS.has(words[at])) {
      return false;
    }
    if (CONFIG_OPTIONS_WITH_VALUE.has(words[at])) {
      at += 1;
    } else if (!words[at].startsWith('-')) {
      plain.push(words[at]);
    }
  }
  const [key, value] = plain[0] === 'set' ? plain.slice(1) : plain;
  return key !== undefined && AUTOSTASH_KEYS.has(key.toLowerCase()) && value !== undefined && !FALSE_VALUES.has(value.toLowerCase());
}

// Whether the command makes a stash by autostash, in the folder it runs in.
function autostashes(command, folder) {
  return simpleCommands(command).some((words) => {
    const parts = gitParts(words);
    if (parts === undefined) {
      return false;
    }
    const [subcommand, ...args] = parts.command;
    if (subcommand === 'config') {
      return setsAutostash(args);
    }
    if (!AUTOSTASH_COMMANDS.has(subcommand) || args.some((arg) => NO_NEW_STASH.has(arg))) {
      return false;
    }
    const flag = args.filter((arg) => arg === '--autostash' || arg === '--no-autostash').at(-1);
    if (flag !== undefined) {
      return flag === '--autostash';
    }
    const keys = subcommand === 'pull' ? AUTOSTASH_KEYS : new Set([`${subcommand}.autostash`]);
    const override = overridden(parts.options, keys);
    if (override !== undefined) {
      return override;
    }
    const at = parts.options.filter(([option]) => option === '-C').reduce((where, [, path]) => resolve(where, path), folder);
    return existsSync(at) && configured(at, keys);
  });
}

// Whether the command makes a commit or a tag.
const commits = (command) =>
  simpleCommands(command).some((words) => {
    const [subcommand, ...args] = gitParts(words)?.command ?? [];
    return subcommand === 'commit' || (subcommand === 'tag' && !TAG_LISTING.test(args.join(' ')));
  });

const repositoryOf = (address) => String(address ?? '').match(REPOSITORY)?.[1].toLowerCase();

// The value of an option among a command's words, given apart or behind an equals sign.
function valueOf(words, ...names) {
  const at = words.findIndex((word) => names.some((name) => word === name || word.startsWith(`${name}=`)));
  return at === -1 ? undefined : words[at].includes('=') ? words[at].slice(words[at].indexOf('=') + 1) : words[at + 1];
}

// Whether a simple command creates an issue at the source, by gh issue create or by a gh api call that sends something.
function createsIssueAt(words, source, folder) {
  const [program, group, ...rest] = programWords(words);
  if (program !== 'gh') {
    return false;
  }
  if (group === 'issue') {
    const repository = valueOf(rest, '-R', '--repo') ?? spawnSync('git', ['config', '--get', 'remote.origin.url'], { cwd: folder, encoding: 'utf8' }).stdout?.trim();
    return rest.some((word) => GH_CREATES.has(word)) && repositoryOf(repository) === source;
  }
  const method = valueOf(rest, '-X', '--method')?.toUpperCase();
  const isSent = method === 'POST' || (method === undefined && rest.some((word) => GH_FIELDS.has(word.split('=')[0])));
  return group === 'api' && isSent && rest.some((word) => word.replace(/^\//, '').toLowerCase() === `repos/${source}/issues`);
}

// Whether the command creates an issue at the project's source, and whether another one runs before it.
function filing(command, folder) {
  const config = existsSync(resolve(folder, CONFIG)) ? JSON.parse(readFileSync(resolve(folder, CONFIG), 'utf8')) : {};
  const source = repositoryOf(config.source);
  if (source === undefined || !command.includes('gh') || !simpleCommands(command).some((words) => createsIssueAt(words, source, folder))) {
    return { isFiled: false, isBehind: false };
  }
  const segments = scan(command, 0, false)[0].split(OPERATORS).filter((_, index) => index % 2 === 0);
  const last = segments.findLastIndex((segment) => CREATES_ISSUE.test(segment));
  return { isFiled: true, isBehind: segments.slice(0, Math.max(last, 0)).some((segment) => !PREPARES.test(segment) && !CREATES_ISSUE.test(segment)) };
}

// Whether the call was sent in one batch after another that can change something, or after any other: the calls of one batch share the
// id of their message in the transcript, and each stands there before the hook of the next one runs.
function batched(transcript, id, isAny = false) {
  if (!id) {
    return false;
  }
  let message;
  for (const entry of entriesFromEnd(transcript, '"tool_use"')) {
    const calls = Array.isArray(entry.message?.content) ? entry.message.content.filter((part) => part?.type === 'tool_use').toReversed() : [];
    for (const call of entry.type === 'assistant' ? calls : []) {
      if (call.id === id) {
        message = entry.message.id;
      } else if (message !== undefined) {
        if (entry.message.id !== message) {
          return false;
        }
        if (isAny || CHANGING_TOOLS.has(call.name)) {
          return true;
        }
      }
    }
  }
  return false;
}

// The refusals a command earns, none when it is gated, read in the folder it runs in and with what the hook says of its caller.
export function refusals(command, folder = process.cwd(), caller = {}) {
  return [
    ...(ungated(command) ? [REFUSAL] : []),
    ...(unread(command) ? [STAGING_REFUSAL] : []),
    ...(stashes(command) ? [STASH_REFUSAL] : []),
    ...(autostashes(command, folder) ? [AUTOSTASH_REFUSAL] : []),
    ...(hasUnreadGit(command) ? [HIDDEN_REFUSAL] : []),
    ...(skipsHooks(command) ? [SKIP_REFUSAL] : []),
    ...scriptsThatCommit(command, folder).map(scriptRefusal),
    ...foldersOfOthers(command, folder, caller).map(folderRefusal),
  ];
}

if (isEntryPoint(import.meta.url)) {
  // A gate that breaks down refuses every command that may commit, told by the word alone, since what reads the
  // command may be the part that broke.
  const guards = (payload) => MAY_COMMIT.test(String(payload.tool_input?.command ?? ''));
  asHook(
    'The Commit Gate',
    (payload) => {
      const folder = typeof payload.cwd === 'string' && existsSync(payload.cwd) ? payload.cwd : process.cwd();
      const command = payload.tool_input?.command ?? '';
      const found = refusals(command, folder, payload);
      try {
        if (commits(command) && batched(payload.transcript_path, payload.tool_use_id)) {
          found.push(BATCH_REFUSAL);
        }
        const { isFiled, isBehind } = filing(command, folder);
        if (isBehind || (isFiled && batched(payload.transcript_path, payload.tool_use_id, true))) {
          found.push(ISSUE_REFUSAL);
        }
      } catch (error) {
        // What the gate already found refuses by itself.
        if (found.length === 0) {
          throw error;
        }
      }
      if (found.length > 0) {
        console.error(found.join('\n'));
        throw new Exit(2);
      }
    },
    guards,
  );
}
