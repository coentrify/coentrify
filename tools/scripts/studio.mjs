#!/usr/bin/env node
// The Studio's List: prints the one thing that waits for the director, with what it shows, what it sets free and how
// many come after (The Studio, The Flow).
//
// usage: studio.mjs
//
// Run from the root of a project on the flow. An entry is a ticket: one with an open Question, or a finished one with an
// "asks" field and no "answer". What it shows stands under its Question, or under For The Director in its Done part. The
// entry that sets the most tickets free comes first, then the priority and the oldest go. It fails on an entry that
// shows nothing or asks for something it does not know, and names each answered ticket still to be archived.
import { existsSync, readFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';
import { ASKS, treeOf } from './flow.mjs';
import { rank } from './next-work.mjs';

const QUESTION = 'question';
const sectionOf = (text, heading) => {
  const level = heading.match(/^#+/)[0].length;
  return text.split(new RegExp(`^${heading}[ \\t]*$`, 'm'))[1]?.split(new RegExp(`^#{1,${level}} `, 'm'))[0].trim() ?? '';
};
const titleOf = (text) => text.match(/^# (.+)$/m)?.[1].trim();

// What waits for the director, in its order, and what was answered and still stands open.
export function entriesOf(folder) {
  const open = [...treeOf(folder).values()].filter(({ archived, go, aside }) => !archived && go && !aside);
  const entries = open.flatMap((ticket) => {
    const text = readFileSync(ticket.path, 'utf8');
    const question = ticket.done ? '' : sectionOf(text, '## Question');
    if (question === '' && !(ticket.done && ticket.asks && ticket.answer === undefined)) {
      return [];
    }
    return [{ ...ticket, title: titleOf(text), asks: question === '' ? ticket.asks : QUESTION, shows: question || sectionOf(text, '### For The Director') }];
  });
  const key = (entry) => [-entry.setsFree.length, rank(entry), entry.since, entry.id];
  const waiting = entries.toSorted((one, other) => {
    const [mine, its] = [key(one), key(other)];
    const at = mine.findIndex((value, index) => value !== its[index]);
    return at === -1 ? 0 : mine[at] < its[at] ? -1 : 1;
  });
  return { waiting, answered: open.filter(({ done, asks, answer }) => done && asks && answer !== undefined) };
}

if (isEntryPoint(import.meta.url)) {
  const config = existsSync('coentrify.json') ? JSON.parse(readFileSync('coentrify.json', 'utf8')) : {};
  const { waiting, answered } = entriesOf(`${config.folders?.docs ?? 'docs'}/development`);
  const problems = waiting.flatMap(({ id, asks, shows }) => [
    ...(shows === '' ? [`${id} asks the director for something and shows nothing. Put it under "### For The Director" in its Done part`] : []),
    ...(asks !== QUESTION && !ASKS.includes(asks) ? [`${id} asks for "${asks}". An entry asks for one of ${ASKS.join(', ')}`] : []),
  ]);
  if (problems.length > 0) {
    console.error(problems.map((problem) => `studio: ${problem} (The Studio)`).join('\n'));
    throw new Exit(1);
  }
  const [first, ...rest] = waiting;
  const parts = first === undefined ? ['Nothing waits for the director.'] : [
    `${first.id} - ${first.title} - ${first.asks}\n${first.path}`,
    first.shows,
    ...(first.setsFree.length > 0 ? [`Sets free: ${first.setsFree.join(', ')}`] : []),
    `${rest.length === 0 ? 'Nothing' : rest.length} more after this one.`,
  ];
  console.log([...parts, ...(answered.length > 0 ? [`Answered, and still to archive: ${answered.map(({ id }) => id).join(', ')}`] : [])].join('\n\n'));
}
