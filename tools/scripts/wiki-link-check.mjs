#!/usr/bin/env node
// The Wiki Link Check: keeps a reply's links to the wiki on its .local name, which the director's devices open, as a
// Claude Code Stop hook.
//
// usage: wiki-link-check.mjs, with the hook's JSON on standard input
//
// It reads wikiDomain in coentrify.json and the --port of start:wiki in package.json, and passes every reply when
// the project lacks either. It reads the reply that ends the turn, last_assistant_message in the hook's JSON, or
// else the last reply in the transcript the JSON names. It refuses the end of the turn once when the reply's
// prose, outside code blocks and code spans, names the wiki by localhost, 127.0.0.1 or 0.0.0.0 and the wiki's
// port. The refusal names each address on the wiki's name, with its path and no port. A turn that goes on because
// a stop hook refused it is let through. A refusal exits 2 with its reason, which Claude Code hands back to the agent.
import { existsSync, readFileSync } from 'node:fs';
import { isEntryPoint, proseLines } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const PORT_FLAG = /--port[= ](\d+)/;
const LOCAL_HOSTS = '(?:localhost|127\\.0\\.0\\.1|0\\.0\\.0\\.0)';

// The wiki's local addresses in a reply's prose, each with the address on the wiki's name in its place.
export function localLinks(reply, domain, port) {
  if (domain === undefined || port === undefined) {
    return [];
  }
  const prose = proseLines(reply).map(([, line]) => line).join('\n');
  const address = new RegExp(`(?:https?://)?${LOCAL_HOSTS}:${port}(?![\\d])([^\\s)\\]>'"]*)`, 'gi');
  const bare = (text) => text.replace(/[.,;:!?]+$/, '');
  return [...prose.matchAll(address)].map(([found, path]) => ({ found: bare(found), named: `http://${domain}.local${bare(path)}` }));
}

// The refusal for the local addresses a reply links, or none.
export function refusal(links) {
  if (links.length === 0) {
    return undefined;
  }
  const pairs = [...new Map(links.map((link) => [link.found, link.named])).entries()]
    .map(([found, named]) => `${found} as ${named}`)
    .join(', ');
  return (
    "Refused: the reply links the wiki by its localhost address, which names the director's own device when the director opens it, never this machine. " +
    `Link a wiki page by the wiki's .local name, with its path and no port: ${pairs} (VitePress Wiki, The Domain).`
  );
}

// The reply that ends the turn: the hook's own field, or else the last reply in the transcript.
function lastReply(payload) {
  if (typeof payload.last_assistant_message === 'string') {
    return payload.last_assistant_message;
  }
  if (!payload.transcript_path || !existsSync(payload.transcript_path)) {
    return '';
  }
  const replies = readFileSync(payload.transcript_path, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return undefined;
      }
    })
    .filter((entry) => entry?.type === 'assistant')
    .map((entry) => (Array.isArray(entry.message?.content) ? entry.message.content : []).filter((part) => part.type === 'text').map((part) => part.text).join('\n'))
    .filter(Boolean);
  return replies.at(-1) ?? '';
}

function readJson(path) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
}

if (isEntryPoint(import.meta.url)) {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
  const domain = readJson('coentrify.json').wikiDomain;
  const port = readJson('package.json').scripts?.['start:wiki']?.match(PORT_FLAG)?.[1];
  const reason = payload.stop_hook_active === true ? undefined : refusal(localLinks(lastReply(payload), domain, port));
  if (reason !== undefined) {
    console.error(reason);
    throw new Exit(2);
  }
}
