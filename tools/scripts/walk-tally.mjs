#!/usr/bin/env node
// The Walk Tally: reads the trace of a thought walk and prints its findings, counted by code (The Thought Walk:
// Findings).
//
// usage: walk-tally.mjs <trace.jsonl> [--stall <n>] [--max-repeats <n>] [--design <file> --model <command>]
//        [--ends <design>] [--aloud]
//
// The trace holds one step of the loop per line, as the Thought Walk writes it: the step's number, the question,
// the action, the concern, the result, the parts the design left undefined, the surprise, the questions open
// after it and the ones it forgot, the facts it stored and recalled, and the game's end, or a last line that says why the walk stopped. A line out
// of that shape refuses with exit 1 and names the line and the field. Otherwise the tally prints the findings as
// markdown and exits 0, since a finding is a judgment for the project, never a failure: the tension, the open
// questions after each step; the feeling of each step; each question left open at the end, or open past --stall steps (5 unless given);
// each step whose action served something other than what mattered most; each question that once mattered most and was
// forgotten; each question forgotten past the cap; each concern before an action; each surprise; each part the design left
// undefined; the peaks of frustration and boredom and each question given up; the steps a skill ran; in a dream walk, the hopes the judge fulfilled, delayed and twisted, a judge that fulfilled more than half, and one that fulfilled fewer than a quarter; the facts that left the mind and came back, and each fact that left it five times or more; and each act repeated past --max-repeats times (10 unless given), case and spacing aside. Given the
// design and a model, each question left open or stalled is traced to the design: a model names the phrase of the
// design that answers it, code checks the phrase stands in the design, and a question the design answers is a miss
// of the walk's world, such as a graph compiled without a value, listed apart from the findings on the design. Given
// --ends, each part left undefined and each question left open that the design does not answer joins the design's
// Open Ends, each once, so a dream walk from that design owes it. The learning compares the questions answered and the
// habits run in the walk's first half against its last. Given --aloud, the walk follows in the player's own words, a
// paragraph a step. Bad arguments refuse with exit 2.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';
import { similar } from './thought-walk/words.mjs';
import { sourced } from './world-graph.mjs';

const USAGE = 'usage: walk-tally.mjs <trace.jsonl> [--stall <n>] [--max-repeats <n>] [--design <file> --model <command>] [--ends <design>] [--aloud]';
const DEFAULT_STALL = 5;
const DEFAULT_MAX_REPEATS = 10;
// The times a fact leaves the player's mind before it counts as one the player keeps losing.
const LOSSES = 5;
const FLAGS = ['--stall', '--max-repeats', '--design', '--model', '--ends'];
const STANDARD = 'The Thought Walk: Findings, standards/tests/the-thought-walk-findings.md';

// The steps a walk takes before its halves say anything of learning.
const MIN_LEARNING = 4;
const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isTexts = (value) => Array.isArray(value) && value.every(isText);

// The fault of a step, or undefined for a step in shape.
export function fault(step) {
  if (step === null || typeof step !== 'object' || Array.isArray(step)) {
    return 'is no JSON object';
  }
  if (!Number.isInteger(step.step) || step.step < 1) {
    return 'has no step number';
  }
  if (isText(step.done)) {
    return isTexts(step.open) ? undefined : 'has no open list';
  }
  if (!isText(step.action)) {
    return 'has no action';
  }
  if (!isText(step.result)) {
    return 'has no result';
  }
  if (step.persona !== undefined && step.persona !== null && !isText(step.persona)) {
    return 'has a persona that is no text';
  }
  const list = ['open', 'forgotten', 'undefined', 'stored', 'recalled', 'gaveUp', 'beliefs'].find((field) => !isTexts(step[field] ?? []) || (field === 'open' && !Array.isArray(step.open)));
  return list === undefined ? undefined : `has no ${list} list of text`;
}

const key = (text) => text.trim().toLowerCase().replace(/\s+/g, ' ');

// The findings of a trace's steps, each list in the order of the trace.
export function tally(steps, { stall = DEFAULT_STALL, maxRepeats = DEFAULT_MAX_REPEATS } = {}) {
  const since = new Map();
  const stalled = new Map();
  const acts = new Map();
  for (const step of steps) {
    for (const question of step.open) {
      const first = since.get(key(question)) ?? step.step;
      since.set(key(question), first);
      if (step.step - first >= stall && !stalled.has(key(question))) {
        stalled.set(key(question), { question, from: first });
      }
    }
    for (const known of [...since.keys()]) {
      if (!step.open.some((question) => key(question) === known)) {
        since.delete(known);
      }
    }
    if (isText(step.action)) {
      const act = acts.get(key(step.action)) ?? { act: step.action, count: 0 };
      act.count += 1;
      acts.set(key(step.action), act);
    }
  }
  const lost = new Map();
  for (const text of steps.flatMap((step) => step.stored ?? [])) {
    const fact = lost.get(key(text)) ?? { fact: text, count: 0 };
    fact.count += 1;
    lost.set(key(text), fact);
  }
  const last = steps.at(-1);
  // The learning slope: what each half of the walk answered and ran by habit, the middle step of an odd walk left out.
  const played = steps.filter((step) => typeof step.result === 'string');
  const half = Math.floor(played.length / 2);
  const share = (part) => ({ steps: part.length, answered: part.reduce((sum, step) => sum + (Array.isArray(step.answered) ? step.answered.length : 0), 0), habits: part.filter((step) => isText(step.skill)).length });
  return {
    learning: played.length >= MIN_LEARNING ? { first: share(played.slice(0, half)), last: share(played.slice(played.length - half)) } : null,
    stored: steps.reduce((sum, step) => sum + (step.stored ?? []).length, 0),
    recalled: steps.reduce((sum, step) => sum + (step.recalled ?? []).length, 0),
    losing: [...lost.values()].filter(({ count }) => count >= LOSSES),
    gaveUp: steps.flatMap((step) => (step.gaveUp ?? []).map((question) => ({ question, step: step.step }))),
    peak: (field) => steps.reduce((top, step) => (typeof step[field] === 'number' && step[field] > (top?.value ?? 0) ? { step: step.step, value: step[field] } : top), undefined),
    skilled: steps.filter((step) => isText(step.skill)).map((step) => ({ step: step.step, skill: step.skill, action: step.action, missed: step.missed === true })),
    dreamed: steps.filter((step) => step.dream !== null && typeof step.dream === 'object' && Array.isArray(step.dream.outcomes) && step.dream.outcomes.length > 0).map((step) => ({ step: step.step, hope: step.dream.hope ?? null, why: step.dream.why ?? null, closes: Array.isArray(step.dream.closes) ? step.dream.closes.filter((close) => typeof close?.thread === 'string' && typeof close.by === 'string') : [] })),
    persona: steps.find((step) => isText(step.persona))?.persona ?? null,
    steps: steps.length,
    ending: last?.done ?? (last?.end ? `the game's end, a ${last.end}` : 'the step limit'),
    tension: steps.map((step) => step.open.length),
    distracted: steps.filter((step) => step.distracted === true).map((step) => ({ step: step.step, question: step.serves ?? step.question, matters: step.matters })),
    dropped: steps.flatMap((step) => (step.dropped ?? []).map((question) => ({ question, step: step.step }))),
    feelings: steps.filter((step) => isText(step.feel)).map((step) => ({ step: step.step, feel: step.feel })),
    unanswered: last?.open ?? [],
    stalled: [...stalled.values()],
    forgotten: steps.flatMap((step) => (step.forgotten ?? []).map((question) => ({ question, step: step.step }))),
    concerns: steps.filter((step) => isText(step.concern)).map((step) => ({ step: step.step, action: step.action, concern: step.concern })),
    surprises: steps.filter((step) => step.surprise === true).map((step) => ({ step: step.step, expect: step.expect, result: step.result })),
    undefined: steps.flatMap((step) => (step.undefined ?? []).map((part) => ({ part, step: step.step }))),
    beliefs: steps.flatMap((step) => (step.beliefs ?? []).map((belief) => ({ belief, step: step.step }))),
    repeated: [...acts.values()].filter(({ count }) => count > maxRepeats),
    stall,
    maxRepeats,
  };
}

export const tracing = (question, design) =>
  `A player of a video game asked the question below and found no answer while playing. Does the game design below give the player a way to find the answer in the game, such as something on screen, a thing to look at or a message? A fact the design keeps but shows the player nowhere, such as a time of day with no clock on screen, gives no way. A way also counts when it shows the question rests on a wrong belief, such as a held item slot shown empty for a question about the item held. A question about the player's own choice, such as whether to go now or later, asks for no fact: reply choice. Reply with two lines:\nANSWERED: yes, no or choice\nWHERE: <a phrase of at most 12 words copied word for word from the design that shows the player the answer, or none>\n\nThe question: ${question}\n\nThe design:\n${design}`;

// Traces each question left open or stalled to the design: one the design gives the player a way to answer in the
// game, at a phrase that stands in the design, is a miss of the walk's world, and moves out of the findings on the
// design. A fact the design keeps and shows the player nowhere stays a finding, and so does a question about the
// player's own choice, which no fact of the design closes.
// The prompt that weighs a belief the player formed against the design.
export const weighing = (belief, design) =>
  `A player of a video game formed the belief below about how the game works. Does the game design below back the belief, contradict it, or leave it open? A belief the design states nothing about is open. Reply with two lines:\nVERDICT: backed, contradicted or open\nWHERE: <a phrase of at most 12 words copied word for word from the design that backs or contradicts it, or none>\n\nThe belief: ${belief}\n\nThe design:\n${design}`;

// Weighs each belief against the design: one the design contradicts, at a phrase that stands in the design, is a
// misconception, a thing the design lets a player believe wrongly.
export function weighed(found, design, ask) {
  const misconceptions = [];
  for (const { belief, step } of found.beliefs) {
    const reply = ask(weighing(belief, design));
    const where = reply.match(/^\W*WHERE\W*:\s*(.+)$/im)?.[1]?.trim();
    if (/^\W*VERDICT\W*:\s*contra/im.test(reply) && where !== undefined && sourced(where, design)) {
      misconceptions.push({ belief, step, where });
    }
  }
  return { ...found, misconceptions };
}

export function traced(found, design, ask) {
  const asked = [...new Set([...found.unanswered, ...found.stalled.map(({ question }) => question)].map(key))];
  const misses = new Map();
  const choices = [];
  for (const text of asked) {
    const question = [...found.unanswered, ...found.stalled.map((each) => each.question)].find((each) => key(each) === text);
    const reply = ask(tracing(question, design));
    const answered = /^\W*ANSWERED\W*:\s*y/im.test(reply);
    if (/^\W*ANSWERED\W*:\s*ch/im.test(reply)) {
      choices.push(question);
    }
    const where = reply.match(/^\W*WHERE\W*:\s*(.+)$/im)?.[1]?.trim();
    if (answered && where !== undefined && sourced(where, design)) {
      misses.set(text, { question, where });
    }
  }
  return {
    ...found,
    unanswered: found.unanswered.filter((question) => !misses.has(key(question))),
    stalled: found.stalled.filter(({ question }) => !misses.has(key(question))),
    misses: [...misses.values()],
    choices,
  };
}

// The findings as markdown, a heading per kind that has any.
export function report(found) {
  const lines = [`${found.steps} steps, ended by ${found.ending}${found.persona ? `, walked as ${found.persona}` : ''}.`, '', `Tension, the questions open after each step: ${found.tension.join(' ')}`];
  if (found.feelings.length > 0) {
    lines.push('', '## Feelings', '', ...found.feelings.map(({ step, feel }) => `- step ${step}: ${feel}`));
  }
  const section = (title, items) => {
    if (items.length > 0) {
      lines.push('', `## ${title}`, '', ...items.map((item) => `- ${item}`));
    }
  };
  section('Beliefs', found.beliefs.map(({ belief, step }) => `step ${step}: ${belief}`));
  section('Misconceptions', (found.misconceptions ?? []).map(({ belief, step, where }) => `"${belief}", at step ${step}, which the design contradicts: "${where}"`));
  section('Missed By The World', (found.misses ?? []).map(({ question, where }) => `"${question}", which the design answers: "${where}"`));
  section('Unanswered', found.unanswered.map((question) => `"${question}", open at the end`));
  section('Stalled', found.stalled.map(({ question, from }) => `"${question}", open from step ${from} for ${found.stall} steps or more`));
  if (found.distracted.length > 0) {
    lines.push('', '## Distraction', '', `${found.distracted.length} of ${found.steps} steps chased something other than what mattered most.`, '', ...found.distracted.map(({ step, question, matters }) => `- step ${step}: chased "${question}" over "${matters}"`));
  }
  if (found.stored > 0 || found.recalled > 0) {
    lines.push('', '## Memory', '', `${found.stored} facts left the mind for long-term memory, and ${found.recalled} came back by recall.`);
    if (found.losing.length > 0) {
      lines.push('', ...found.losing.map(({ fact, count }) => `- "${fact}" left the mind ${count} times, a fact the player keeps losing and a candidate to keep in view`));
    }
  }
  const frustration = found.peak('frustration');
  const boredom = found.peak('boredom');
  if (frustration !== undefined || boredom !== undefined || found.gaveUp.length > 0) {
    lines.push('', '## Struggle', '');
    lines.push(frustration === undefined ? 'No frustration.' : `Frustration peaked at ${frustration.value} at step ${frustration.step}.`);
    lines.push(boredom === undefined ? 'No boredom.' : `Boredom peaked at ${boredom.value} at step ${boredom.step}.`);
    if (found.gaveUp.length > 0) {
      lines.push('', ...found.gaveUp.map(({ question, step }) => `- "${question}", given up at step ${step} after four tries the world met with nothing new, a dead end the player could not steer`));
    }
  }
  if (found.learning !== null) {
    const { first, last } = found.learning;
    const trend = last.answered > first.answered ? 'more' : last.answered < first.answered ? 'fewer' : 'as many';
    lines.push('', '## Learning', '', `The first ${first.steps} steps answered ${first.answered} questions and ran ${first.habits} habits, and the last ${last.steps} answered ${last.answered} and ran ${last.habits}, so the player answers ${trend} as the walk goes on.`);
  }
  if (found.skilled.length > 0) {
    lines.push('', '## Skills', '', `${found.skilled.length} of ${found.steps} steps ran a habit, with no model call for the pick.`, '', ...found.skilled.map(({ step, skill, action, missed }) => `- step ${step}: "${action}", the skill "${skill}"${missed ? ', which missed its known result, a habit kept past its use' : ''}`));
  }
  if (found.dreamed.length > 0) {
    const count = (kind) => found.dreamed.filter(({ hope }) => hope === kind).length;
    const granted = count('fulfilled');
    lines.push('', '## Dreams', '', `Of ${found.dreamed.length} outcomes dreamed, the judge fulfilled a hope at ${granted}, delayed one at ${count('delayed')}, twisted one at ${count('twisted')}, and left the hopes aside at ${count(null)}.`);
    // A judge that grants most hopes flatters the player, and a reward that always comes as expected stops landing.
    if (granted * 2 > found.dreamed.length) {
      lines.push('', 'The judge fulfilled more than half the hopes, a judge that grants every wish.');
    }
    // A judge that seldom pays off leaves every gap open, and a gap that never closes turns to frustration.
    if (granted * 4 < found.dreamed.length) {
      lines.push('', 'The judge fulfilled fewer than a quarter of the hopes, a judge that withholds every payoff.');
    }
    // A thread the seed or a walk left owed and the judge named closed is a gap of the design the dream filled.
    const closes = found.dreamed.flatMap(({ step, closes: threads }) => threads.map(({ thread, by }) => ({ step, thread, by })));
    if (closes.length > 0) {
      lines.push('', `The judge closed ${closes.length} owed ${closes.length === 1 ? 'thread' : 'threads'}.`);
    }
    lines.push('', ...found.dreamed.map(({ step, hope, why }) => `- step ${step}: ${hope ?? 'no hope'}${why === null ? '' : `, ${why}`}`));
    lines.push(...closes.map(({ step, thread, by }) => `- step ${step} closed: ${thread}, by "${by}"`));
  }
  section('Dropped', found.dropped.map(({ question, step }) => `"${question}", once what mattered most, forgotten at step ${step}`));
  section('Forgotten', found.forgotten.map(({ question, step }) => `"${question}", forgotten at step ${step}, past the cap`));
  section('Concerns', found.concerns.map(({ step, action, concern }) => `step ${step}, before "${action}": ${concern}`));
  section('Surprises', found.surprises.map(({ step, expect, result }) => `step ${step}: expected ${expect}, and perceived ${result}`));
  section('Undefined', found.undefined.map(({ part, step }) => `step ${step}: ${part}`));
  section('Repeated', found.repeated.map(({ act, count }) => `"${act}" ${count} times, past ${found.maxRepeats}, a candidate for automation`));
  return `${lines.join('\n')}\n`;
}

// The walk in the player's own words, a paragraph a step, from what the trace holds: what matters most, the question,
// the act and what it expected, the worry, what it saw, learned and felt, and what it gave up.
export function aloud(steps) {
  const end = (text) => text.trim().replace(/[.!?]*$/, '');
  // A line the trace holds closes as a sentence, keeping its own question mark.
  const close = (text) => (/[.!?]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`);
  // A clause inside a sentence opens in lower case, while a word such as I or a name keeps its capital.
  const inner = (text) => end(text).replace(/^([A-Z])(?=[a-z])/, (letter) => letter.toLowerCase());
  const paragraphs = steps
    .filter((step) => typeof step.result === 'string')
    .map((step) => {
      const said = [];
      if (isText(step.matters)) {
        said.push(`What matters most: ${close(step.matters)}`);
      }
      if (isText(step.question)) {
        said.push(`I ask: ${close(step.question)}`);
      }
      said.push(`${isText(step.skill) ? 'By habit, I do' : 'I do'}: ${end(step.action ?? '')}${isText(step.expect) ? `, expecting ${inner(step.expect)}` : ''}.`);
      if (isText(step.concern)) {
        said.push(`I worry: ${end(step.concern)}.`);
      }
      said.push(`I see: ${close(step.result)}`);
      const learned = (step.learned ?? []).filter(isText);
      if (learned.length > 0) {
        said.push(`I learn: ${learned.map(end).join('. ')}.`);
      }
      if (isText(step.feel)) {
        said.push(`I feel ${inner(step.feel)}.`);
      }
      for (const question of (step.gaveUp ?? []).filter(isText)) {
        said.push(`I give up on: ${close(question)}`);
      }
      return `**Step ${step.step}.** ${said.join(' ')}`;
    });
  return ['', '## Think-Aloud', '', paragraphs.join('\n\n')].join('\n') + '\n';
}

// A design with the walk's open ends under its Open Ends heading: each part it left undefined and each question left
// open that it does not answer, each once, so a dream walk from the design owes them (The Thought Walk: Dream Walking).
// An end that says the same as one listed, or as an earlier one, such as how far off the wolves are and how far off
// the paws are, is one gap, so the judge is never told one gap many times. Given a model, an end that asks the same
// in other words, such as how far off the wolves are and the pack's distance, is one gap too: the model names each
// new end that repeats an earlier one by number, since whether two questions ask the same is a judgment.
export const repeating = (ends) =>
  `Below are open questions about a game's design, numbered. Name each question that asks for the same fact as a question with a lower number, in other words or in part, one line for each:\nSAME: <its number> = <the lower number>\nReply with no line if none repeats.\n\n${ends.map((end, index) => `${index + 1}. ${end}`).join('\n')}`;

// The new ends a model names as repeating an earlier one, listed or new, by their place among the new.
function repeats(ask, listed, fresh) {
  const found = new Set();
  if (listed.length + fresh.length < 2) {
    return found;
  }
  for (const [, later, earlier] of ask(repeating([...listed, ...fresh])).matchAll(/^\W*SAME\W*:\s*(\d+)\s*=\s*(\d+)/gim)) {
    if (Number(earlier) >= 1 && Number(earlier) < Number(later) && Number(later) > listed.length) {
      found.add(Number(later) - listed.length - 1);
    }
  }
  return found;
}

export function withEnds(design, found, ask = undefined) {
  const ends = [...found.undefined.map(({ part }) => part), ...found.unanswered.filter((question) => !(found.choices ?? []).some((choice) => key(choice) === key(question)))];
  const rows = design.split('\n');
  const at = rows.findIndex((row) => /^##\s+open ends\s*$/i.test(row));
  let stop = at + 1;
  while (at !== -1 && stop < rows.length && !/^##\s/.test(rows[stop])) {
    stop += 1;
  }
  const listed = at === -1 ? [] : rows.slice(at + 1, stop).filter((row) => /^\s*-\s+/.test(row)).map((row) => row.replace(/^\s*-\s+/, '').trim());
  const fresh = ends
    .map((end) => end.trim())
    .filter((end, index, all) => end !== '' && !listed.some((known) => similar(known, end)) && !all.slice(0, index).some((earlier) => similar(earlier, end)));
  const repeated = ask === undefined || fresh.length === 0 ? new Set() : repeats(ask, listed, fresh);
  const added = fresh.filter((end, index) => !repeated.has(index));
  if (added.length === 0) {
    return { design, added };
  }
  const items = added.map((end) => `- ${end}`);
  if (at === -1) {
    return { design: `${design.replace(/\n*$/, '')}\n\n## Open Ends\n\n${items.join('\n')}\n`, added };
  }
  let last = stop - 1;
  while (last > at && rows[last].trim() === '') {
    last -= 1;
  }
  const head = last === at ? [...rows.slice(0, at + 1), ''] : rows.slice(0, last + 1);
  return { design: [...head, ...items, ...rows.slice(last + 1)].join('\n'), added };
}

function refuse(message, code) {
  console.error(`walk-tally: ${message}`);
  throw new Exit(code);
}

function limit(args, flag, fallback) {
  const index = args.indexOf(flag);
  if (index === -1) {
    return fallback;
  }
  const value = Number(args[index + 1]);
  if (!Number.isInteger(value) || value < 1) {
    refuse(`${flag} takes a whole number of 1 or more. ${USAGE}`, 2);
  }
  return value;
}

if (isEntryPoint(import.meta.url)) {
  const args = process.argv.slice(2);
  const path = args[0];
  const flags = args.slice(1);
  const paired = flags.filter((arg) => arg !== '--aloud');
  const known = paired.length % 2 === 0 && paired.every((arg, index) => index % 2 === 1 || FLAGS.includes(arg));
  if (path === undefined || path.startsWith('--') || !known) {
    refuse(USAGE, 2);
  }
  if (!existsSync(path)) {
    refuse(`${path} is no file. ${USAGE}`, 2);
  }
  const steps = [];
  readFileSync(path, 'utf8')
    .split('\n')
    .forEach((line, index) => {
      if (line.trim() === '') {
        return;
      }
      let step;
      try {
        step = JSON.parse(line);
      } catch {
        step = undefined;
      }
      const problem = step === undefined ? 'is no JSON' : fault(step);
      if (problem !== undefined) {
        refuse(`${path}:${index + 1} ${problem}. Write the step in the shape the trace takes (${STANDARD}).`, 1);
      }
      steps.push(step);
    });
  const found = tally(steps, { stall: limit(paired, '--stall', DEFAULT_STALL), maxRepeats: limit(paired, '--max-repeats', DEFAULT_MAX_REPEATS) });
  const named = (flag) => (paired.includes(flag) ? paired[paired.indexOf(flag) + 1] : undefined);
  const [designPath, model] = [named('--design'), named('--model')];
  if ((designPath === undefined) !== (model === undefined)) {
    refuse(`--design and --model go together. ${USAGE}`, 2);
  }
  if (designPath !== undefined && !existsSync(designPath)) {
    refuse(`${designPath} is no file. ${USAGE}`, 2);
  }
  const ask = (input) => {
    const result = spawnSync(model, { shell: true, input, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    if (result.status !== 0) {
      refuse(`the model command failed: ${model}\n${result.stderr}`, 1);
    }
    return result.stdout;
  };
  const final = designPath === undefined ? found : weighed(traced(found, readFileSync(designPath, 'utf8'), ask), readFileSync(designPath, 'utf8'), ask);
  process.stdout.write(report(final));
  if (flags.includes('--aloud')) {
    process.stdout.write(aloud(steps));
  }
  const endsPath = named('--ends');
  if (endsPath !== undefined) {
    if (!existsSync(endsPath)) {
      refuse(`${endsPath} is no file. ${USAGE}`, 2);
    }
    const written = withEnds(readFileSync(endsPath, 'utf8'), final, model === undefined ? undefined : ask);
    writeFileSync(endsPath, written.design);
    console.log(`\nOpen ends: ${written.added.length} added to ${endsPath}.`);
  }
}
