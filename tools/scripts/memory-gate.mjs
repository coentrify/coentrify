#!/usr/bin/env node
// The Memory Gate: keeps the project's knowledge out of the harness's own memory folder, as a Claude Code
// PreToolUse hook on the file tools (General Working Rules, The Repository Holds The Project's Knowledge).
//
// usage: memory-gate.mjs, with the hook's JSON on standard input
//
// It reads the call's file_path or notebook_path. A path in a memory folder of Claude Code, a memory folder
// under .claude/projects/<project>/, refuses with exit 2, and the reason points the knowledge to the repository.
// Every other call passes silently.
import { readFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { hookInput } from './as-hook.mjs';
import { Exit } from './exit.mjs';

const SOURCE = 'node_modules/coentrify/src/standards/behavior/general-working-rules.md';
const MEMORY = /(?:^|[\\/])\.claude[\\/]projects[\\/][^\\/]+[\\/]memory(?:[\\/]|$)/;

// The matcher a project wires the hook under: every file tool of Claude Code that writes.
export const MATCHER = 'Write|Edit|MultiEdit|NotebookEdit';

// Whether a file tool's call writes into a memory folder of Claude Code.
export function writesMemory(input) {
  const path = input?.file_path ?? input?.notebook_path;
  return typeof path === 'string' && MEMORY.test(path);
}

if (isEntryPoint(import.meta.url)) {
  const payload = JSON.parse(hookInput() || '{}');
  if (writesMemory(payload.tool_input)) {
    console.error(
      `Refused: the harness's memory folder reaches no other agent or session, and the director can neither read nor veto it (General Working Rules, The Repository Holds The Project's Knowledge, ${SOURCE}). ` +
        "Write what you learned into the repository: a rule into the standards by healing, the way healing in coentrify.json says, and a fact of the product or its work into the page or the ticket it belongs on.",
    );
    throw new Exit(2);
  }
}
