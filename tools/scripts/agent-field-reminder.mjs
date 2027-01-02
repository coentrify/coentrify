#!/usr/bin/env node
// The Agent Field Reminder: after a call that launches an agent with a brief that names a ticket, reminds the
// conductor to write the started agent into each ticket's agent field on main, as a Claude Code PostToolUse hook
// (The Conductor).
//
// usage: agent-field-reminder.mjs, with the hook's JSON on standard input
//
// It reads workflow in coentrify.json, and stays silent unless the project is on the tickets workflow. It reads
// every text value of the call's input, at any depth, and finds the ids of the workflow's types: FEAT, BUG,
// DEBT, HEAL, DOCS, SPIKE, GAME, LORE, EPIC and STORY, a dash and a number. A call whose input names one answers with one
// line of additionalContext that names the ids, and a call that names none, a search subagent say, prints
// nothing. A reminder, never a refusal: it always exits 0, and a call the harness refused runs no
// PostToolUse hook.
import { existsSync, readFileSync } from 'node:fs';
import { hookInput } from './as-hook.mjs';
import { PARENT_PREFIXES, TICKET_PREFIXES, isEntryPoint } from './docs-checks.mjs';

const TICKETS = 'tickets';
const ID = new RegExp(`(?<![\\w-])(?:${[...TICKET_PREFIXES, ...PARENT_PREFIXES].join('|')})-\\d+(?![\\w-])`, 'g');

// The matcher a project wires the hook under: the Agent tool, and a desktop app's session start.
export const MATCHER = 'Agent|Task|mcp__.*start_session';

// Every text value of a tool's input, at any depth.
function texts(value) {
  if (typeof value === 'string') {
    return [value];
  }
  if (value !== null && typeof value === 'object') {
    return Object.values(value).flatMap(texts);
  }
  return [];
}

// The ticket ids a launch's input names, each once, in the order they first come.
export function ticketIds(input) {
  return [...new Set(texts(input).flatMap((text) => text.match(ID) ?? []))];
}

// The reminder a launch earns, or undefined for one that names no ticket.
export function reminder(input) {
  const ids = ticketIds(input);
  if (ids.length === 0) {
    return undefined;
  }
  return `Write the started agent's name into the agent field of each ticket it was given, on main, before the turn ends: ${ids.join(', ')}. Leave out a ticket the brief only links (The Conductor).`;
}

if (isEntryPoint(import.meta.url)) {
  const config = existsSync('coentrify.json') ? JSON.parse(readFileSync('coentrify.json', 'utf8')) : {};
  if (config.workflow === TICKETS) {
    const hook = JSON.parse(hookInput() || '{}');
    const line = reminder(hook.tool_input ?? {});
    if (line !== undefined) {
      console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: line } }));
    }
  }
}
