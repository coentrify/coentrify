// The agents a session has started: who is a builder and who is at work, read off the records the harness keeps in a
// folder beside the session's transcript, one file per agent with its name, its description and its end.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { entriesFromEnd, firstEntry, textOf } from './transcript.mjs';

const ROLES = 'builder|tester|designer|scout|healer|docs-agent|reviewer|conductor';
const ROLE = new RegExp(`\\b(${ROLES})(?:-(\\d+))?\\b`, 'i');
const NUMBERED_ROLE = new RegExp(`\\b(${ROLES})-(\\d+)\\b`, 'i');
const NEW_NAME = new RegExp(`\\byou are (?:now )?(${ROLES})-(\\d+)\\b`, 'i');
// The same name on any line of a message that reached an agent, since the harness can open such a message with lines of its own.
const NAME_TOLD = new RegExp(`^\\W*you are (?:now )?(${ROLES})-(\\d+)\\b`, 'im');
const TRANSCRIPT = /\.jsonl$/;
const RECORD = /^agent-(.+)\.meta\.json$/;
const BUILDER = 'builder';
const STARTS_AGENT = /^(?:Agent|Task)$/;
const STARTS_SESSION = /(?:start_session|create_session)$/;

const firstLine = (text) => String(text ?? '').trimStart().split('\n')[0];
const read = (match) => (match ? { role: match[1].toLowerCase(), number: match[2] === undefined ? undefined : Number(match[2]) } : undefined);

// The role and the number a name, a title or a description gives, the first text that names a role deciding, or else the
// first role with a number on a brief's first line.
export function roleOf(texts, brief = '') {
  return texts.map((text) => read(String(text ?? '').match(ROLE))).find(Boolean) ?? read(firstLine(brief).match(NUMBERED_ROLE));
}
export const isBuilder = (role) => role?.role === BUILDER;

// The name a message gives on its first line, "You are builder-3 now.", as a role and a number.
export const newNameIn = (message) => read(firstLine(message).match(NEW_NAME));

// The records of a session's agents, none for a session that started nobody.
export function agentsOf(transcript) {
  const folder = typeof transcript === 'string' && TRANSCRIPT.test(transcript) ? join(transcript.replace(TRANSCRIPT, ''), 'subagents') : '';
  return (folder !== '' && existsSync(folder) ? readdirSync(folder) : []).flatMap((file) => {
    const id = file.match(RECORD)?.[1];
    let record;
    try {
      record = id === undefined ? undefined : JSON.parse(readFileSync(join(folder, file), 'utf8'));
    } catch {
      // A record still being written says nothing yet.
    }
    return record !== null && typeof record === 'object' ? [{ id, name: record.name, description: record.description, isAtWork: record.finished !== true, path: join(folder, `agent-${id}.jsonl`) }] : [];
  });
}

// The first message of an agent, which holds its brief.
const briefOf = ({ path }) => textOf(firstEntry(path, ({ type }) => type === 'user') ?? {});
// Whether a message that reached an agent, its brief included, named a ticket.
export const wasTold = ({ path }, id) =>
  [...entriesFromEnd(path, id)].some((entry) => entry.type === 'user' && new RegExp(`\\b${id}(?!\\d)`).test(textOf(entry)));
// The last name a message gave an agent, its brief included, as a role and a number.
function nameTold({ path }) {
  for (const entry of entriesFromEnd(path, 'ou are ')) {
    const name = entry.type === 'user' ? read(textOf(entry).match(NAME_TOLD)) : undefined;
    if (name) {
      return name;
    }
  }
  return undefined;
}
const roleOfAgent = (agent) => roleOf([agent.name, agent.description]) ?? roleOf([], briefOf(agent));

// What an agent is called: the last name it was given, or its role and number, or else what its record says.
export function calledOf(agent) {
  const { role, number } = nameTold(agent) ?? roleOfAgent(agent) ?? {};
  return role !== undefined && number !== undefined ? `${role}-${number}` : (agent.name ?? agent.description ?? role ?? agent.id);
}

// Whether a session has started a builder, which makes it the conductor. The session check, npm/bin/coentrify.js, reads the
// same from the name and the description, and cannot import this file.
export const hasStartedBuilder = (transcript) => agentsOf(transcript).some(({ name, description }) => isBuilder(roleOf([name, description])));

// The agent a message goes to, by its id or its name, with its role under the last name it was given.
export function agentAt(to, transcript) {
  const name = String(to ?? '').replace(/ \[[^\]]*\]$/, '');
  const found = agentsOf(transcript).filter((agent) => agent.id === name || agent.name === name);
  const agent = found.find(({ isAtWork }) => isAtWork) ?? found[0];
  return agent ? { ...agent, ...(nameTold(agent) ?? roleOfAgent(agent)) } : { ...roleOf([name]) };
}

// The numbers of the builders this session has at work: given to a start that has no answer yet, and said by a record or
// by a session's start in this turn. A record can outlast an agent that was stopped, so the two are told apart.
export function numbersGiven({ transcript_path: transcript, tool_use_id: own }, except) {
  const [ended, failed, starting, started] = [new Set(), new Set(), [], []];
  for (const entry of entriesFromEnd(transcript)) {
    const parts = Array.isArray(entry.message?.content) ? entry.message.content : [];
    const results = parts.filter((part) => part?.type === 'tool_result');
    if (entry.type === 'user' && results.length === 0) {
      break;
    }
    results.forEach((result) => (result.is_error === true ? failed : ended).add(result.tool_use_id));
    for (const { id, name, input = {} } of parts.filter((part) => part?.type === 'tool_use' && part.id !== own)) {
      const role = STARTS_AGENT.test(name) || STARTS_SESSION.test(name) ? roleOf([input.name, input.title, input.description], input.prompt) : undefined;
      if (isBuilder(role) && !failed.has(id) && (!ended.has(id) || STARTS_SESSION.test(name))) {
        (ended.has(id) ? started : starting).push(role.number);
      }
    }
  }
  const recorded = agentsOf(transcript).filter((agent) => agent.isAtWork && agent.id !== except).map(roleOfAgent).filter(isBuilder);
  return { starting: starting.filter(Boolean), said: [...started, ...recorded.map(({ number }) => number)].filter(Boolean) };
}
