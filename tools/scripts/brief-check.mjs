#!/usr/bin/env node
// The Brief Check: refuses the start of an agent in a worktree whose brief gives it no scratch folder of its own, or leaves the
// worktree to the agent, as a Claude Code PreToolUse hook (Agent Roles, Every Brief Says).
//
// usage: brief-check.mjs, with the hook's JSON on standard input
//
// An agent works in a worktree where the harness gives it one, where its brief names one of the repository's, and where it is a
// numbered builder. Its scratch folder stands on a line of the brief that says scratch, as a path whose last folder holds the
// agent's name, such as builder-2, or for an agent with no such name as any folder below the shared one. A builder the harness
// gives no worktree reads in its brief which one is its own. A fork, which has its conductor's whole session, and an agent on a
// machine of its own pass.
import { spawnSync } from 'node:child_process';
import { basename } from 'node:path';
import { isBuilder, roleOf } from './agents.mjs';
import { asHook } from './as-hook.mjs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const REFUSED = 2;
const RULE = '(Agent Roles, Every Brief Says)';
const FORK = 'fork';
const PATH = /[^\s"'`(),;]*\/[^\s"'`(),;]*/g;
const SHARED = /^\W*(?:scratch\w*|te?mp)\W*$/i;

// The matcher a project wires the hook under: the start of an agent of the session.
export const MATCHER = 'Agent|Task';

const pathsOn = (line) => (line.match(PATH) ?? []).map((path) => path.replace(/[/.:]+$/, '')).filter(Boolean);
const linesSaying = (word, brief) => brief.split('\n').filter((line) => word.test(line));

// The other worktrees of the repository the session stands in.
function worktrees() {
  const { stdout } = spawnSync('git', ['worktree', 'list', '--porcelain'], { encoding: 'utf8' });
  return (stdout ?? '').split('\n').filter((line) => line.startsWith('worktree ')).slice(1).map((line) => line.slice('worktree '.length));
}

function hasOwnScratch(brief, name) {
  const folders = linesSaying(/scratch/i, brief).flatMap(pathsOn).map((path) => basename(path));
  return folders.some((folder) => (name === undefined ? !SHARED.test(folder) : new RegExp(`\\b${name}(?!\\d)`, 'i').test(folder)));
}

// What the brief of an agent lacks, each with the line to add.
export function lacking({ name: given, description, prompt: brief = '', isolation, subagent_type: type }) {
  if (type === FORK || isolation === 'remote') {
    return [];
  }
  const role = roleOf([given, description], brief);
  const name = role?.number === undefined ? undefined : `${role.role}-${role.number}`;
  const isNumberedBuilder = isBuilder(role) && name !== undefined;
  const saysWhich = isNumberedBuilder && linesSaying(/worktree/i, brief).some((line) => pathsOn(line).length > 0);
  const isNamed = isolation === 'worktree' || saysWhich || brief.includes('git worktree add') || worktrees().some((path) => brief.includes(path));
  if (!isNamed && !isNumberedBuilder) {
    return [];
  }
  const whose = name ?? 'this agent';
  return [
    ...(isNamed ? [] : [`The brief of ${whose} names no worktree. A brief names the one the agent works in, and never leaves the choice to the agent, since nobody then knows which folder is taken. Add: "Your worktree: <path>, on the branch <branch>."`]),
    ...(hasOwnScratch(brief, name)
      ? []
      : [`The brief of ${whose} gives no scratch folder of its own, and the agents of a session share the one the harness names, so one can run a script another wrote over its own. Add: "Your scratch folder: <the session's scratch folder>/${name ?? '<a name for this agent>'}. Every script, draft and log of yours goes there, and you run no script from outside it."`]),
  ];
}

if (isEntryPoint(import.meta.url)) {
  asHook('The Brief Check', ({ tool_name: tool, tool_input: input = {} }) => {
    const found = new RegExp(`^(?:${MATCHER})$`).test(tool) ? lacking(input) : [];
    if (found.length > 0) {
      console.error(`Refused: ${found.join('\n')}\n${RULE}`);
      throw new Exit(REFUSED);
    }
  });
}
