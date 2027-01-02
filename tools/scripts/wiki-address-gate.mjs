#!/usr/bin/env node
// The Wiki Address Gate: refuses a browser tool's call that would open the wiki by its .local name, which the
// agent's browser asks the director to allow, as a Claude Code PreToolUse hook on the browser tools.
//
// usage: wiki-address-gate.mjs, with the hook's JSON on standard input
//
// It reads wikiDomain in coentrify.json, and passes every call when the project sets none. It refuses a call when
// any text value of its input, at any depth, such as a navigate's url or a batch's step, is an address on the
// wiki's name, <wikiDomain>.local, with or without its scheme. A text that only names the host, such as a step's
// summary, passes. The refusal names the wiki's localhost address, with the --port of start:wiki where it has
// one. A refusal exits 2 with its reason, which Claude Code hands back to the agent.
import { existsSync, readFileSync } from 'node:fs';
import { hookInput } from './as-hook.mjs';
import { isEntryPoint } from './docs-checks.mjs';

const PORT_FLAG = /--port[= ](\d+)/;

// The matcher a project wires the hook under: every browser tool of Claude Code, and no other tool.
export const MATCHER = 'mcp__.*(Claude_Browser|claude-in-chrome)__.*';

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

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// The refusals a call earns: one where an input value is an address on the wiki's .local name.
export function refusals(input, domain, port) {
  if (domain === undefined) {
    return [];
  }
  const host = `${domain}.local`;
  const address = new RegExp(`^(?:https?://)?${escape(host)}(?:[:/?#]|$)`, 'i');
  if (!texts(input).some((text) => address.test(text.trim()))) {
    return [];
  }
  const local = `http://localhost:${port ?? '<port>'}`;
  return [
    `Refused: ${host} is the wiki's name for the director's devices, and the browser asks the director to allow it. ` +
      `Open the wiki at ${local}, the address the Wiki Start hook names, which the browser opens without asking (VitePress Wiki).`,
  ];
}

function readJson(path) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
}

if (isEntryPoint(import.meta.url)) {
  const payload = JSON.parse(hookInput() || '{}');
  const domain = readJson('coentrify.json').wikiDomain;
  const port = readJson('package.json').scripts?.['start:wiki']?.match(PORT_FLAG)?.[1];
  const found = refusals(payload.tool_input ?? {}, domain, port);
  if (found.length > 0) {
    console.error(found.join('\n'));
    process.exitCode = 2;
  }
}
