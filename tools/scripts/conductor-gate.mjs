#!/usr/bin/env node
// The Conductor Gate: keeps the main session's hands off the product, as a Claude Code PreToolUse hook on the file
// tools (The Conductor, What It Does).
//
// usage: conductor-gate.mjs, with the hook's JSON on standard input
//
// It reads workflow, trunk and folders in coentrify.json, and stays silent unless the project is on the tickets
// workflow. A call refuses where its file lies in the main checkout, that checkout has the trunk checked out, and the
// file is the product's: outside the docs and the standards, in no folder that opens with a dot, no settings file at
// the root and not ignored by git. A worktree, a branch and a subagent pass, since a builder works there.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, sep } from 'node:path';
import { isEntryPoint, isOnTickets } from './docs-checks.mjs';
import { hookInput } from './as-hook.mjs';
import { Exit } from './exit.mjs';

const CONFIG = 'coentrify.json';
const TRUNK = 'main';
const SOURCE = 'node_modules/coentrify/src/standards/tickets-workflow/the-conductor.md';
const SETTINGS = new Set([CONFIG, 'CLAUDE.md', 'AGENTS.md', 'package.json', 'package-lock.json']);

// The matcher a project wires the hook under: every file tool of Claude Code that writes.
export const MATCHER = 'Write|Edit|MultiEdit|NotebookEdit';

function git(folder, ...args) {
  const { status, stdout } = spawnSync('git', ['-C', folder, ...args], { encoding: 'utf8' });
  return { ok: status === 0, text: (stdout ?? '').trim() };
}

// The nearest folder of a path that is on disk, since a new file's own folder may not be.
function standing(path) {
  let folder = dirname(path);
  while (!existsSync(folder) && folder !== dirname(folder)) {
    folder = dirname(folder);
  }
  return folder;
}

// The product's file a call writes on the trunk of the main checkout, from its root, or undefined.
export function productFile({ tool_input: input, cwd = process.cwd(), agent_id: subagent }) {
  const named = input?.file_path ?? input?.notebook_path;
  if (typeof named !== 'string' || subagent) {
    return undefined;
  }
  const path = isAbsolute(named) ? named : join(cwd, named);
  const folder = standing(path);
  const [root, own, common] = git(folder, 'rev-parse', '--path-format=absolute', '--show-toplevel', '--git-dir', '--git-common-dir').text.split('\n');
  if (!root || own !== common || !existsSync(join(root, CONFIG))) {
    return undefined;
  }
  const { workflow, trunk = TRUNK, folders = {} } = JSON.parse(readFileSync(join(root, CONFIG), 'utf8'));
  if (!isOnTickets({ workflow }) || git(root, 'branch', '--show-current').text !== trunk) {
    return undefined;
  }
  const inside = join(git(folder, 'rev-parse', '--show-prefix').text, relative(folder, path)).split(sep).join('/');
  const kept = [folders.docs ?? 'docs', folders.standards ?? 'standards'].map((name) => `${name.replace(/\/$/, '')}/`);
  const isKept = inside.startsWith('.') || SETTINGS.has(inside) || kept.some((name) => inside.startsWith(name));
  return isKept || git(root, 'check-ignore', '-q', '--', inside).ok ? undefined : inside;
}

if (isEntryPoint(import.meta.url)) {
  const file = productFile(JSON.parse(hookInput() || '{}'));
  if (file !== undefined) {
    console.error(
      `Refused: ${file} is the product's, and the main session builds nothing (The Conductor, ${SOURCE}). ` +
        'File the fix as a ticket, or put it in the ticket it belongs to, and hand it to a builder in a worktree of its own. ' +
        'An update of coentrify runs on a branch.',
    );
    throw new Exit(2);
  }
}
