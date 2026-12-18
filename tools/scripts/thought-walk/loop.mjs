// The loop of the Thought Walk: every step recalls, focuses on a question, chooses an action, has the world answer
// it, and reads the result, each phase a fresh brief to a model with the player's memory alone (The Thought Walk:
// The Player).
import { MAX_HOPES, dreamed } from './dream.mjs';
import { MAX_STAKES, learnedAt, recalledAt, remember, settle, tied } from './memory.mjs';
import { ask } from './model.mjs';
import { MAX_BELIEFS, MAX_NEW, MAX_OPTIONS, prompts } from './prompts.mjs';
import { learn, missed, skilled } from './skills.mjs';
import { struggle } from './struggle.mjs';
import { described, queried } from './world.mjs';
import { key, labeled, pointed, same, similar } from './words.mjs';

const START = 'start the game';
// The steps between two reflections, a few, so a belief rests on what the player has seen since the last.
const REFLECT = 5;

// The player before the first step: nothing known, nothing asked, and no place yet.
export const fresh = () => ({ facts: [], long: [], skills: [], tries: [], results: [], frustration: 0, boredom: 0, open: [], last: 'nothing yet, the game has not started', log: [], used: {}, mattered: [], stakes: {}, place: null, visited: [], values: {}, hopes: [], kinds: [], dreamt: [], closed: [] });

// Recall before the step: long-term facts that the questions on the mind or the last result bring back.
function recalling(before, number, run) {
  const recalled = recalledAt(before.long, [...before.open, before.last].join(' '), number);
  const back = settle(before.facts, recalled, run.facts);
  const long = [...before.long.filter((fact) => !recalled.some((held) => same(held.text, fact.text))), ...back.stored];
  return { recalled, stored: back.stored, state: { ...before, facts: back.short, long } };
}

// The focus of a step: what matters most, the question the player chases, and the questions a known fact settles.
function focus(state, number, run) {
  const used = { ...state.used };
  const reply = ask(run.model, prompts.ask(state));
  const matters = pointed(labeled(reply, 'MATTERS')[0], state.open) ?? null;
  // A persona's taste reaches only a call of its own that picks what to chase, after what matters most is named.
  const chosen = run.persona === undefined ? labeled(reply, 'QUESTION')[0] : labeled(ask(run.model, prompts.chase(state, matters, run.persona.picks)), 'QUESTION')[0];
  const question = pointed(chosen, state.open) ?? chosen ?? state.open[0] ?? null;
  // A question a known fact already answers closes, unless the player still chases it or names it as mattering.
  const settled = labeled(reply, 'SETTLED')
    .map((value) => pointed(value, state.open))
    .filter((text) => text !== undefined && !(question !== null && same(text, question)) && !(matters !== null && same(text, matters)));
  const facts = matters === null ? state.facts : tied(state.facts, matters, number);
  // Within a step, what matters most counts as touched last, then what the player chases, and a question new
  // at the step before both, so a fresh aside is forgotten before the focus.
  if (question !== null) {
    used[key(question)] = number + 0.25;
  }
  if (matters !== null) {
    used[key(matters)] = number + 0.5;
  }
  return { state: { ...state, facts }, matters, question, settled, used };
}

// The choice of a step: the options, and the pick among them, or the habit that continues the last move.
function choose(state, question, matters, run) {
  const options = labeled(ask(run.model, prompts.options(state, question)), 'OPTION').slice(0, MAX_OPTIONS);
  if (options.length === 0) {
    return { done: 'no option left' };
  }
  const skill = skilled(state.skills, state.action, options);
  let picked;
  if (skill === undefined) {
    const reply = ask(run.model, prompts.pick(state, question, options, matters));
    picked = { action: pointed(labeled(reply, 'ACTION')[0], options) ?? options[0], expect: labeled(reply, 'EXPECT')[0] ?? 'nothing in particular', concern: labeled(reply, 'CONCERN')[0] ?? null };
  } else {
    // A habit runs with no pick: the option that continues the move, expecting what the skill showed before.
    picked = { action: skill.option, expect: skill.result, concern: null };
  }
  // An action that brings the player closer to what matters most serves it, a step on the way included, though the
  // player set out to chase another question. A side trip serves the chased question alone. A judge told only what
  // matters and the action decides, since the player who chose a side trip argues it is on the way, and a judge told
  // the chased question too favors it.
  const serves = matters !== null && !same(matters, question) && /^\W*y/i.test(labeled(ask(run.model, prompts.aim(matters, picked.action)), 'AIM')[0] ?? '') ? matters : question;
  return { options, skill, picked, serves };
}

// The reading of a step: what the player learned and now asks, its struggle and skills, and the line of the trace.
function reading(number, state, run, turn, world, recall) {
  const { question, matters, settled, used, options, skill, picked, serves } = turn;
  const { result } = world;
  // Every few steps the player reflects: what it now believes about how the game works, from all it knows, a belief
  // it acts on as on any fact, and one the Walk Tally weighs against the design.
  const reflecting = number % REFLECT === 0;
  const reply = ask(run.model, prompts.read(state, picked.action, picked.expect, result, run.seed !== undefined, reflecting));
  const beliefs = reflecting ? labeled(reply, 'BELIEF').slice(0, MAX_BELIEFS) : [];
  // A dreaming player names what it hopes will happen, and the judge of the next outcome weighs it.
  const hope = run.seed === undefined ? null : (labeled(reply, 'HOPE')[0] ?? null);
  const answered = labeled(reply, 'ANSWERED')
    .map((value) => pointed(value, state.open))
    .filter((text) => text !== undefined);
  const learned = labeled(reply, 'LEARNED').slice(0, MAX_NEW);
  const knows = [...learned, ...beliefs];
  const added = labeled(reply, 'NEW').slice(0, MAX_NEW);
  const open = state.open.filter((known) => !answered.some((text) => same(known, text)) && !settled.some((text) => same(known, text)));
  const felt = struggle(state, question, answered, result);
  const stakes = matters === null ? (state.stakes ?? {}) : { ...state.stakes, [key(matters)]: Math.min((state.stakes?.[key(matters)] ?? 0) + 1, MAX_STAKES) };
  const remembered = remember(question !== null && !answered.some((text) => same(text, question)) && !open.some((known) => same(known, question)) ? [...open, question] : open, added, run.cap, used, number, stakes);
  // A question given up leaves the mind, and the player may come back to it later as a new try.
  const kept = { ...remembered, open: remembered.open.filter((text) => !felt.gaveUp.some((given) => similar(given, text))) };
  const mattered = matters === null ? state.mattered : [...new Set([...state.mattered, key(matters)])];
  const surprise = /^y/i.test(labeled(reply, 'SURPRISE')[0] ?? '');
  const weight = 1 + (answered.length > 0 ? 1 : 0) + (surprise ? 1 : 0);
  // A learned fact that says the same as one in long-term memory brings that one back onto the mind.
  const known = knows.map((text) => state.long.find((fact) => similar(fact.text, text)));
  const minded = settle(
    state.facts,
    knows.map((text, index) => learnedAt(text, number, weight, known[index])),
    run.facts,
  );
  const miss = missed(skill, result, felt.gaveUp);
  return {
    line: {
      step: number,
      persona: run.persona?.name ?? null,
      matters,
      question,
      serves,
      distracted: matters !== null && serves !== null && !same(matters, serves),
      options,
      action: picked.action,
      expect: picked.expect,
      concern: picked.concern,
      result,
      target: world.target ?? null,
      kind: world.kind ?? null,
      set: world.set ?? [],
      undefined: world.undefined,
      learned,
      beliefs,
      answered,
      settled,
      skill: skill?.action ?? null,
      missed: miss,
      new: added,
      feel: labeled(reply, 'FEEL')[0] ?? null,
      surprise,
      recalled: recall.recalled.map((fact) => fact.text),
      stored: [...recall.stored, ...minded.stored].map((fact) => fact.text),
      mind: minded.short.map((fact) => fact.text),
      frustration: felt.frustration,
      boredom: felt.boredom,
      gaveUp: felt.gaveUp,
      open: kept.open,
      forgotten: kept.forgotten,
      dropped: kept.forgotten.filter((text) => mattered.includes(key(text))),
      end: world.end,
      hope,
      dream: world.dream ?? null,
    },
    hopes: hope === null ? state.hopes : [...state.hopes, hope].slice(-MAX_HOPES),
    kinds: world.dream === undefined || world.dream.outcomes.length === 0 ? state.kinds : [...state.kinds, world.dream.hope],
    dreamt: world.dreamt ?? state.dreamt,
    closed: world.closed ?? state.closed,
    used: kept.used,
    mattered,
    stakes,
    facts: minded.short,
    tries: felt.tries,
    skills: number === 1 ? state.skills : learn(state.skills, picked.action, result, answered.length > 0 && !surprise, skill, miss),
    long: [...state.long.filter((fact) => !known.includes(fact)), ...minded.stored],
    place: world.place ?? state.place,
    visited: world.visited ?? state.visited,
    values: world.values ?? state.values,
  };
}

// One step of the loop. The first step starts the game, and every later one asks, chooses, acts and reads. A step
// with no question or no option left ends the walk.
export function step(number, before, run) {
  const recall = recalling(before, number, run);
  let { state } = recall;
  let turn = { question: null, matters: null, settled: [], used: { ...state.used }, options: [], skill: undefined, picked: { action: START, expect: 'the game starts', concern: null }, serves: null };
  if (number !== 1) {
    const focused = focus(state, number, run);
    ({ state } = focused);
    if (focused.question === null) {
      return { done: 'no question left' };
    }
    const chosen = choose(state, focused.question, focused.matters, run);
    if (chosen.done !== undefined) {
      return { done: chosen.done, question: focused.question };
    }
    turn = { ...focused, ...chosen };
  }
  const world = run.seed !== undefined ? dreamed(run, state, turn.picked.action) : run.graph === undefined ? described(run, state, turn.picked.action) : queried(run, state, turn.picked.action, number === 1);
  return reading(number, state, run, turn, world, recall);
}

// The player after a step, carried to the next.
export function next(state, outcome) {
  const { line, used, mattered, stakes, place, visited, values, facts, long, skills, tries, hopes, kinds, dreamt, closed } = outcome;
  return {
    facts,
    long,
    skills,
    tries,
    results: [...state.results, line.result],
    frustration: line.frustration,
    boredom: line.boredom,
    open: line.open,
    last: `${line.action}: ${line.result}`,
    action: line.action,
    log: [...state.log, `${line.action}: ${line.result}`],
    used,
    mattered,
    stakes,
    place,
    visited,
    values,
    hopes,
    kinds,
    dreamt,
    closed,
  };
}
