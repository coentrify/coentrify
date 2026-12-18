#!/usr/bin/env node
// The Thought Walk: runs a player that knows nothing through a game's design, one baby step at a time, and
// writes the trace the Walk Tally reads (The Thought Walk).
//
// usage: thought-walk.mjs (--design <file> [--design <file>...] | --world <graph>) --model <command>
//        [--world-model <command>] --trace <file> [--steps <n>] [--cap <n>] [--facts <n>] [--persona <file>]
//
// The player's memory is code: the facts on its mind, capped at --facts (8 unless given), the facts in long-term
// memory, the questions on its mind, capped at --cap (4 unless given), and what just happened. Past the facts' cap,
// the lightest and stalest fact moves to long-term memory, a fact weighing more when its step answered a question or
// surprised the player. Before each step, code recalls onto the mind up to three long-term facts that share words
// with the questions on the mind or the last result. Every step briefs the model fresh with that memory alone, in baby steps: the one
// question most wanted, up to three options to answer it, the pick with what the player expects and any concern,
// and the reading of the result, with how it makes the player feel. The player names apart what matters most for
// what it is trying to do and what it most wants to chase, so a step that chases something else is a distracted
// one, and a question that once mattered most and slipped from the mind is dropped. The world, a model briefed fresh with the design and the walk so far, answers
// each action with only what the player perceives, names each part the design leaves open, and ends the game.
// Given a world graph of one part in place of the design (World Graph), code answers a look or a move from the graph, so a
// thing the design leaves out is never there, and a model only routes the action to a thing within reach and
// plays the rules of a thing the player acts on.
// A model is a shell command that reads its prompt on standard input and prints its reply, such as a local
// model's runner, so any model fits. Past the cap, the question touched least recently is forgotten. The walk ends at
// the game's end, at --steps steps (40 unless given), or when the player has no question left. Each step is a
// line of the trace, written as it goes. A persona, a short list of flavor picks, reaches only the call that picks what
// to chase, so a persona changes what the player finds interesting and nothing else.
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';
import { apply, initial, look, reach } from './world-graph.mjs';

const USAGE = 'usage: thought-walk.mjs (--design <file> [--design <file>...] | --world <graph>) --model <command> [--world-model <command>] --trace <file> [--steps <n>] [--cap <n>] [--facts <n>] [--persona <file>]';
const DEFAULT_STEPS = 40;
const DEFAULT_CAP = 4;
const DEFAULT_FACTS = 8;
const RECALL = 3;
// The most flavor picks a persona holds, so a persona stays a short list of taste.
const MAX_PICKS = 8;
// A point of a fact's weight keeps it on the mind as long as this many steps of freshness.
const WEIGHT_STEPS = 4;
// The most a fact weighs, so no fact stays on the mind for good.
const MAX_WEIGHT = 4;
// The failed tries at a question, rephrasings counted, before the player gives it up.
const GIVE_UP = 4;
// What a feeling keeps of itself from one step to the next.
const FADE = 0.7;
// How strong a feeling is before the player is told of it.
const FELT = 1.5;
// The times a move works alike before it counts as a confirmed skill.
const CONFIRM = 2;
// The share of the shorter fact's words that the longer holds when two facts say the same.
const SIMILAR = 0.6;
// The words a fact shares with what matters most to serve it.
const TIED = 2;
const STOP = new Set('a also an and are as at be but by can do does for from has have here how i if in into is it its just me my no not now of on or really so still that the then there this to was what when where which who why will with yet you your'.split(' '));
const MAX_OPTIONS = 3;
const MAX_NEW = 2;
const HISTORY = 12;
const START = 'start the game';
const NONE = /^(none|no|nothing|-)?\.?$/i;

const PLAYER = 'You play a video game you have never played before. You know only what is written here.';

// The lines of a reply that open with a label, such as QUESTION:, case aside.
export function labeled(reply, label) {
  return reply
    .split('\n')
    .map((line) => line.trim().match(new RegExp(`^\\W*${label}\\W*:\\s*(.*)$`, 'i'))?.[1]?.trim())
    .filter((value) => value !== undefined && value !== '' && !NONE.test(value));
}

const list = (items) => (items.length === 0 ? '- nothing yet' : items.map((item) => `- ${item}`).join('\n'));
const numbered = (items) => (items.length === 0 ? '- nothing yet' : items.map((item, index) => `${index + 1}. ${item}`).join('\n'));

// A small model points at an item by its number more reliably than it repeats its words, so the questions on
// the mind and the options stand numbered, and a reply names a number.
export function pointed(value, items) {
  const number = Number(value?.match(/^\s*(\d+)\b/)?.[1]);
  return Number.isInteger(number) && number >= 1 && number <= items.length ? items[number - 1] : undefined;
}

function memory(state) {
  const mood = moods(state);
  return `Facts you know:\n${list(state.facts.map((fact) => fact.text))}\n\nQuestions on your mind:\n${numbered(state.open)}\n\nWhat just happened: ${state.last}${mood.length === 0 ? '' : `\n\nHow the struggle leaves you: ${mood.join(', and ')}.`}`;
}

// The feelings strong enough to tell the player, from the struggle code keeps.
export function moods(state) {
  return [
    ...((state.frustration ?? 0) >= FELT ? ['frustrated, since your recent tries answered nothing'] : []),
    ...((state.boredom ?? 0) >= FELT ? ['bored, since what you see keeps repeating'] : []),
  ];
}

// Whether two questions are about the same thing: alike, or sharing two words, such as a locked shed asked about in
// many ways.
export function related(first, second) {
  return similar(first, second) || [...words(first)].filter((word) => words(second).has(word)).length >= TIED;
}

// The struggle after a step, kept in code: the fruitless tries at each thing, the questions given up after enough of
// them, and two feelings that build and fade. A try is fruitless when the world answers nothing new, whatever the
// player tried, and tries at related questions count together, so a dead end is given up, since outcomes the player
// cannot steer lead to passivity (Controllability). Frustration builds on a step whose chased question stays
// unanswered, and halves when a question is answered. Boredom builds on a result alike to an earlier one, since a
// stimulus that repeats loses its pull (Habituation).
export function struggle(before, question, answered, result) {
  const repeated = (before.results ?? []).some((earlier) => similar(earlier, result));
  // An answer clears the tries of a question alike, unless the world answered nothing new, such as a padlock that holds again.
  const tries = (before.tries ?? []).filter(({ question: tried }) => repeated || !answered.some((text) => similar(text, tried))).map((each) => ({ ...each }));
  const failed = question !== null && !answered.some((text) => same(text, question));
  if (question !== null && repeated) {
    const known = tries.find((each) => related(each.question, question));
    if (known === undefined) {
      tries.push({ question, count: 1 });
    } else {
      known.count += 1;
    }
  }
  const gaveUp = tries.filter(({ count }) => count >= GIVE_UP).map(({ question: tried }) => tried);
  const fade = (value) => Math.round(value * FADE * 10) / 10;
  let frustration = fade(before.frustration ?? 0) + (failed ? 1 : 0);
  if (answered.length > 0) {
    frustration = Math.round(frustration * 5) / 10;
  }
  return {
    tries: tries.filter(({ count }) => count < GIVE_UP),
    gaveUp,
    frustration,
    boredom: fade(before.boredom ?? 0) + (repeated ? 1 : 0),
  };
}

export const prompts = {
  ask: (state) =>
    `${PLAYER}\n\n${memory(state)}\n\nWhich question on your mind matters most for what you are trying to do, and which one do you most want to chase right now? The two can differ. Does a fact you know already answer a question on your mind? Reply with three lines:\nMATTERS: <the number of a question on your mind, or none>\nQUESTION: <the number of a question on your mind, or a new question of at most 12 words>\nSETTLED: <the number of a question on your mind that a fact you know already answers, or none>`,
  chase: (state, matters, taste) =>
    `${PLAYER}\n\n${memory(state)}${matters === null ? '' : `\n\nWhat matters most: ${matters}`}\n\nYour taste in games:\n${list(taste)}\n\nWhich question do you most want to chase right now? It can differ from what matters most. Your taste can pull you toward a thing you perceived that no question on your mind asks about yet: then it is a new question about it. Reply with one line:\nQUESTION: <the number of a question on your mind, or a new question of at most 12 words>`,
  aim: (matters, action) =>
    `A player of a video game wants to know: ${matters}\nThe player does: ${action}\n\nDoes the action help with that, even by a step on the way, such as moving toward a thing or searching where it may be, or is it a side trip for something else? Reply with one line:\nAIM: yes or no`,
  options: (state, question) =>
    `${PLAYER}\n\n${memory(state)}\n\nYour question: ${question}\n\nWhat could you do right now to find out? Only what a player can do: look around, move, use controls and things you have seen. Each option is one action done once, such as one chop, never a batch of repeats. Reply with up to ${MAX_OPTIONS} lines:\nOPTION: <one action of at most 10 words>`,
  pick: (state, question, options, matters) =>
    `${PLAYER}\n\n${memory(state)}\n\nYour question: ${question}${matters === null || same(matters, question) ? '' : `\nWhat matters most: ${matters}`}\nYour options:\n${numbered(options)}\n\nWhich one do you do? Reply with three lines:\nACTION: <the number of the option you pick>\nEXPECT: <what you expect to happen, in at most 12 words>\nCONCERN: <a worry about doing it, in at most 12 words, or none>`,
  world: (design, log, action) =>
    `You are the world of the game described below. The player does an action, and you describe what the player perceives as a result, in one to three short present-tense sentences. Never hint, never describe what the player did not look at, never mention the description. The game holds only what the description states: never add a thing it leaves out, such as a clock, a time of day, a counter or a label. When the description does not say, give the plainest result and add a line UNDEFINED: <what the description leaves open>. A move along a way toward the next place the description names arrives there, when the description leaves the distance open, and names the distance open. An action that asks for many repeats, such as chopping every tree, plays only its first. When the game ends, add a line END: win or END: lose.\n\nThe game:\n${design}\n\nThe walk so far:\n${list(log.slice(-HISTORY))}\n\nThe action: ${action}`,
  route: (place, within, action) =>
    `A player in a video game stands at ${place}. Within reach:\n${numbered(within)}\n\nThe player does: ${action}\n\nWhich thing within reach does the action act on, and how? Reply with two lines:\nTARGET: <the number of a thing within reach, or none if it acts on nothing within reach>\nKIND: <look to see, read, check or examine it; go to move to it; use to act on it in any other way>`,
  rules: (node, held, log, action) =>
    `You are the rules of one thing in a video game. The thing: ${node.name}. ${node.is}\nIts rules:\n${list(node.does)}\nThe values within reach now:\n${list(held)}\n\nThe walk so far:\n${list(log.slice(-HISTORY))}\n\nThe player does: ${action}\n\nDescribe what the player perceives as a result, in one or two short present-tense sentences, from this thing and its rules alone, never adding anything they do not state. Add a line SET: <id>.<name> = <value> for each value within reach the result changes. When they do not say what happens, reply with a line UNDEFINED: <what they leave open> alone. When the game ends, add a line END: win or END: lose.`,
  passing: (each, held, action, result) =>
    `You keep the ongoing rules of a video game, the ones that run on their own as time passes:\n${list(each)}\nThe values now:\n${list(held)}\n\nThe player just did: ${action}\nThe result: ${result}\n\nJudge first how long that takes in the game, such as seconds to look at a thing and minutes to walk a path, and run the ongoing rules for that long. Reply with a line SET: <id>.<name> = <value> for each value the ongoing rules change, as many as fit, or SET: none.`,
  read: (state, action, expect, result) =>
    `${PLAYER}\n\n${memory(state)}\n\nYou did: ${action}\nYou expected: ${expect}\nYou perceive: ${result}\n\nReply with lines, as many of each as fit, LEARNED and NEW at most ${MAX_NEW}:\nLEARNED: <a fact you now know, in at most 12 words>\nANSWERED: <the number of a question on your mind that this answers>\nNEW: <a new question of at most 12 words, never one already on your mind>\nFEEL: <how this makes you feel, in a few words>\nSURPRISE: yes or no`,
};

// Runs a model command with a prompt on standard input, and returns its reply.
function ask(command, prompt) {
  const result = spawnSync(command, { shell: true, input: prompt, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (result.status !== 0) {
    console.error(`thought-walk: the model command failed: ${command}\n${result.stderr}`);
    throw new Exit(1);
  }
  return result.stdout.trim();
}

const same = (first, second) => first.trim().toLowerCase() === second.trim().toLowerCase();
const key = (text) => text.trim().toLowerCase();

// A plural's singular, or a verb's plain form: ferries to ferry, leaves to leave, reaching to reach, never glass to glas.
function single(word) {
  if (word.length > 5 && word.endsWith('ing')) {
    return word.slice(0, -3);
  }
  if (word.length > 4 && word.endsWith('ies')) {
    return `${word.slice(0, -3)}y`;
  }
  return word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;
}

// The words of a text that carry its meaning: lowercase, with no short or common word, each in its single form. A
// number is a word at any length, since a fact's number tells it apart.
export function words(text) {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => (word.length > 2 || /^\d+$/.test(word)) && !STOP.has(word))
      .map(single),
  );
}

// Whether two facts or questions say the same: the same words, or most of the words of the shorter in the longer, such as a beach that
// extends south with tide pools and the southern beach that extends far with tide pools.
export function similar(first, second) {
  const [one, two] = [words(first), words(second)];
  const shared = [...one].filter((word) => two.has(word)).length;
  const alike = one.size > 0 && one.size === two.size && shared === one.size;
  return same(first, second) || alike || (Math.min(one.size, two.size) >= 2 && shared / Math.min(one.size, two.size) >= SIMILAR);
}

// How long a fact stays on the mind: the step it was last touched, plus its weight in steps.
const activation = (fact) => fact.touched + WEIGHT_STEPS * (fact.weight - 1);

// Adds facts to the mind, and past the cap moves the least active to long-term memory, the oldest among equals. A fact
// that says the same as one on the mind touches that one, and a fact touched at the latest step stays, since what
// the player just learned or recalled is in focus.
export function settle(short, added, cap) {
  const next = [...short];
  const now = Math.max(-Infinity, ...added.map((fact) => fact.touched));
  for (const fact of added) {
    const known = next.findIndex((held) => similar(held.text, fact.text));
    if (known === -1) {
      next.push(fact);
    } else {
      next[known] = { ...next[known], touched: fact.touched, weight: Math.max(next[known].weight, fact.weight) };
    }
  }
  const stored = [];
  const fading = (fact) => (fact.touched >= now ? Infinity : activation(fact));
  while (next.length > cap) {
    const least = next.reduce((lowest, fact, index) => (fading(fact) < fading(next[lowest]) ? index : lowest), 0);
    stored.push(...next.splice(least, 1));
  }
  return { short: next, stored };
}

// The long-term facts that share the most words with a cue, up to the limit, the more active first among equals.
// A fact that shares no word stays in long-term memory.
export function recall(long, cue, limit = RECALL) {
  const wanted = words(cue);
  return long
    .map((fact) => ({ fact, shared: [...words(fact.text)].filter((word) => wanted.has(word)).length }))
    .filter(({ shared }) => shared > 0)
    .sort((first, second) => second.shared - first.shared || activation(second.fact) - activation(first.fact))
    .slice(0, limit)
    .map(({ fact }) => fact);
}

// Adds new questions to the memory, and past the cap forgets the one the player touched least recently: asked,
// chased, named as mattering most or added. A question that keeps mattering stays, and one left alone slips.
export function remember(open, added, cap, used, now) {
  const next = [...open];
  const touched = { ...used };
  for (const question of added) {
    if (!next.some((known) => same(known, question))) {
      next.push(question);
    }
    touched[key(question)] = now;
  }
  const forgotten = [];
  while (next.length > cap) {
    const stalest = next.reduce((oldest, question, index) => ((touched[key(question)] ?? 0) < (touched[key(next[oldest])] ?? 0) ? index : oldest), 0);
    forgotten.push(...next.splice(stalest, 1));
  }
  return { open: next, forgotten, used: touched };
}

// Whether two moves are the same move: the same verb, the first word, and one more word in common, so a chop of one
// tree and a chop of the next are one move, while a look at a stump is another.
export function alike(first, second) {
  const verb = (text) => text.trim().toLowerCase().match(/[a-z]+/)?.[0];
  const shared = [...words(first)].filter((word) => words(second).has(word) && word !== verb(first));
  return verb(first) !== undefined && verb(first) === verb(second) && shared.length >= 1;
}

// The habit a step runs: a confirmed skill that continues the move just made, such as a chop after a chop, with the
// option among the step's options that makes it, the most used skill first.
export function skilled(skills, previous, options) {
  if (previous === null || previous === undefined) {
    return undefined;
  }
  const skill = skills
    .filter((each) => each.wins >= CONFIRM && alike(each.action, previous) && options.some((option) => alike(option, each.action)))
    .sort((first, second) => second.wins - first.wins)[0];
  return skill === undefined ? undefined : { ...skill, option: options.find((option) => alike(option, skill.action)) };
}

// The skills after a step. A move works when it answered a question and its result surprised no one. A move alike to
// a skill's that works with a result alike wins once more, and any other working move starts a skill of one win,
// confirmed once it wins again, so no skill compiles from one lucky success. Only a deliberate pick wins, so a habit
// never feeds itself. A habit that missed loses a win, so a habit that stops working falls back to a pick.
export function learn(skills, action, result, worked, habit, missed) {
  const next = skills.map((each) => ({ ...each }));
  if (habit !== undefined) {
    const ran = next.find((each) => same(each.action, habit.action));
    if (missed && ran !== undefined) {
      ran.wins -= 1;
    }
    return next;
  }
  const known = next.find((each) => alike(each.action, action) && similar(each.result, result));
  if (!worked) {
    return next;
  }
  if (known === undefined) {
    next.push({ action, result, wins: 1 });
  } else {
    known.wins += 1;
  }
  return next;
}

// The facts a cue recalls at a step, touched then and one weight stronger, up to the most a fact weighs, since a
// memory recalled grows stronger.
export function recalledAt(long, cue, now) {
  return recall(long, cue).map((fact) => ({ ...fact, touched: now, weight: Math.min(fact.weight + 1, MAX_WEIGHT) }));
}

// One step of the loop: the question, the options, the pick, the world's answer and the reading of it.
function step(number, before, run) {
  const action = number === 1 ? START : undefined;
  // Recall before the step: long-term facts that the questions on the mind or the last result bring back.
  const recalled = recalledAt(before.long, [...before.open, before.last].join(' '), number);
  const back = settle(before.facts, recalled, run.facts);
  let state = { ...before, facts: back.short, long: [...before.long.filter((fact) => !recalled.some((held) => same(held.text, fact.text))), ...back.stored] };
  let question = null;
  let options = [];
  let picked = { action: START, expect: 'the game starts', concern: null };
  let matters = null;
  let serves = null;
  let settled = [];
  let skill;
  const used = { ...state.used };
  if (action === undefined) {
    const focus = ask(run.model, prompts.ask(state));
    matters = pointed(labeled(focus, 'MATTERS')[0], state.open) ?? null;
    // A persona's taste reaches only a call of its own that picks what to chase, after what matters most is named.
    const chosen = run.persona === undefined ? labeled(focus, 'QUESTION')[0] : labeled(ask(run.model, prompts.chase(state, matters, run.persona.picks)), 'QUESTION')[0];
    question = pointed(chosen, state.open) ?? chosen ?? state.open[0] ?? null;
    // A question a known fact already answers closes, unless the player still chases it or names it as mattering.
    settled = labeled(focus, 'SETTLED')
      .map((value) => pointed(value, state.open))
      .filter((text) => text !== undefined && !(question !== null && same(text, question)) && !(matters !== null && same(text, matters)));
    // A fact on the mind that serves what matters most is held in mind with it: touched, and weighing one more once.
    if (matters !== null) {
      const goal = words(matters);
      const facts = state.facts.map((fact) =>
        [...words(fact.text)].filter((word) => goal.has(word)).length >= TIED ? { ...fact, touched: number, weight: Math.min(fact.weight + (fact.tied ? 0 : 1), MAX_WEIGHT), tied: true } : fact,
      );
      state = { ...state, facts };
    }
    // Within a step, what matters most counts as touched last, then what the player chases, and a question new
    // at the step before both, so a fresh aside is forgotten before the focus.
    if (question !== null) {
      used[key(question)] = number + 0.25;
    }
    if (matters !== null) {
      used[key(matters)] = number + 0.5;
    }
    if (question === null) {
      return { done: 'no question left' };
    }
    options = labeled(ask(run.model, prompts.options(state, question)), 'OPTION').slice(0, MAX_OPTIONS);
    if (options.length === 0) {
      return { done: 'no option left', question };
    }
    skill = skilled(state.skills, state.action, options);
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
    serves = matters !== null && !same(matters, question) && /^\W*y/i.test(labeled(ask(run.model, prompts.aim(matters, picked.action)), 'AIM')[0] ?? '') ? matters : question;
  }
  const world = run.graph === undefined ? described(run, state, picked.action) : queried(run, state, picked.action, number === 1);
  const { result } = world;
  const reading = ask(run.model, prompts.read(state, picked.action, picked.expect, result));
  const answered = labeled(reading, 'ANSWERED')
    .map((value) => pointed(value, state.open))
    .filter((text) => text !== undefined);
  const learned = labeled(reading, 'LEARNED').slice(0, MAX_NEW);
  const added = labeled(reading, 'NEW').slice(0, MAX_NEW);
  const open = state.open.filter((known) => !answered.some((text) => same(known, text)) && !settled.some((text) => same(known, text)));
  const felt = struggle(state, question, answered, result);
  const remembered = remember(question !== null && !answered.some((text) => same(text, question)) && !open.some((known) => same(known, question)) ? [...open, question] : open, added, run.cap, used, number);
  // A question given up leaves the mind, and the player may come back to it later as a new try.
  const kept = { ...remembered, open: remembered.open.filter((text) => !felt.gaveUp.some((given) => similar(given, text))) };
  const mattered = matters === null ? state.mattered : [...new Set([...state.mattered, key(matters)])];
  const surprise = /^y/i.test(labeled(reading, 'SURPRISE')[0] ?? '');
  const weight = 1 + (answered.length > 0 ? 1 : 0) + (surprise ? 1 : 0);
  // A learned fact that says the same as one in long-term memory brings that one back onto the mind.
  const known = learned.map((text) => state.long.find((fact) => similar(fact.text, text)));
  const minded = settle(
    state.facts,
    learned.map((text, index) => (known[index] === undefined ? { text, step: number, touched: number, weight } : { ...known[index], touched: number, weight: Math.max(known[index].weight, weight) })),
    run.facts,
  );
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
      answered,
      settled,
      skill: skill?.action ?? null,
      // A habit misses when its result is not its skill's, or when the step gives a question up, a routine getting nowhere.
      missed: skill !== undefined && (!similar(skill.result, result) || felt.gaveUp.length > 0),
      new: added,
      feel: labeled(reading, 'FEEL')[0] ?? null,
      surprise,
      recalled: recalled.map((fact) => fact.text),
      stored: [...back.stored, ...minded.stored].map((fact) => fact.text),
      mind: minded.short.map((fact) => fact.text),
      frustration: felt.frustration,
      boredom: felt.boredom,
      gaveUp: felt.gaveUp,
      open: kept.open,
      forgotten: kept.forgotten,
      dropped: kept.forgotten.filter((text) => mattered.includes(key(text))),
      end: world.end,
    },
    used: kept.used,
    mattered,
    facts: minded.short,
    tries: felt.tries,
    skills: action === undefined ? learn(state.skills, picked.action, result, answered.length > 0 && !surprise, skill, skill !== undefined && (!similar(skill.result, result) || felt.gaveUp.length > 0)) : state.skills,
    long: [...state.long.filter((fact) => !known.includes(fact)), ...minded.stored],
    place: world.place ?? state.place,
    visited: world.visited ?? state.visited,
    values: world.values ?? state.values,
  };
}

const unruled = (answer) => answer.split('\n').filter((line) => !/^\W*(UNDEFINED|END)\W*:/i.test(line.trim())).join(' ').trim();

// The world from the design: a model briefed with the design answers the action.
function described(run, state, action) {
  const answer = ask(run.worldModel, prompts.world(run.design, state.log, action));
  return { result: unruled(answer), undefined: labeled(answer, 'UNDEFINED'), end: labeled(answer, 'END')[0]?.toLowerCase() ?? null };
}

// The world from the graph: the start, a look and a move are read from the graph by code, a model routes the action
// to a thing within reach, and a model plays the rules of a thing the player uses. A use with no rule leaves a part
// of the design open. The values the nodes hold live in code, a rule changes only a value the graph holds, and
// after every step the ongoing rules, such as a clock's, run.
function queried(run, state, action, starting) {
  const { graph } = run;
  const byId = (id) => graph.nodes.find((node) => node.id === id);
  if (starting) {
    const at = [graph.start];
    const now = initial(graph);
    const hand = reach(graph, graph.start, at).filter((node) => node.anywhere);
    const shown = hand.length === 0 ? '' : ` On screen and at hand: ${hand.map((node) => node.name).join(', ')}.`;
    return { result: `${look(graph, byId(graph.start), now)}${shown}`, undefined: [], end: null, place: graph.start, visited: at, values: now, set: [], target: graph.start, kind: 'look' };
  }
  const outcome = acted(run, state, action, byId);
  const each = graph.nodes.flatMap((node) => node.each.map((rule) => `${node.id}: ${rule}`));
  if (each.length === 0) {
    return outcome;
  }
  const passed = apply(outcome.values, ask(run.worldModel, prompts.passing(each, held(outcome.values), action, outcome.result)));
  return { ...outcome, values: passed.now, set: [...outcome.set, ...passed.changes] };
}

const held = (values, ids = Object.keys(values)) => ids.flatMap((id) => Object.entries(values[id] ?? {}).map(([name, value]) => `${id}.${name} = ${value}`));

// One action on the graph: routed by a model, a look or a move read by code, and a use played from its rules.
function acted(run, state, action, byId) {
  const { graph } = run;
  const now = state.values;
  const here = byId(state.place);
  const within = reach(graph, state.place, state.visited);
  const route = ask(run.worldModel, prompts.route(here.name, within.map((node) => node.name), action));
  const target = pointed(labeled(route, 'TARGET')[0], within);
  const kind = (labeled(route, 'KIND')[0] ?? 'look').toLowerCase().match(/look|go|use/)?.[0] ?? 'look';
  const plain = { undefined: [], end: null, values: now, set: [], kind };
  if (target === undefined) {
    return { ...plain, result: `Nothing like that is within reach at ${here.name}.`, target: null };
  }
  if (kind === 'go' && here.leads.includes(target.id)) {
    return { ...plain, result: look(graph, target, now), place: target.id, visited: [...new Set([...state.visited, target.id])], target: target.id };
  }
  if (kind !== 'use') {
    return { ...plain, result: look(graph, target, now), target: target.id };
  }
  const open = [`what happens when the player does "${action}" to ${target.name}`];
  if (target.does.length === 0) {
    return { ...plain, result: 'Nothing happens.', undefined: open, target: target.id };
  }
  const answer = ask(run.worldModel, prompts.rules(target, held(now, within.map((node) => node.id)), state.log, action));
  const result = answer
    .split('\n')
    .filter((line) => !/^\W*(UNDEFINED|END|SET)\W*:/i.test(line.trim()))
    .join(' ')
    .trim();
  const changed = apply(now, answer);
  return {
    ...plain,
    result: result === '' ? 'Nothing happens.' : result,
    undefined: result === '' && labeled(answer, 'UNDEFINED').length === 0 ? open : labeled(answer, 'UNDEFINED'),
    end: labeled(answer, 'END')[0]?.toLowerCase() ?? null,
    values: changed.now,
    set: changed.changes,
    target: target.id,
  };
}

function refuse(message, code) {
  console.error(`thought-walk: ${message}`);
  throw new Exit(code);
}

function flags(args) {
  const values = { design: [] };
  for (let index = 0; index < args.length; index += 2) {
    const [flag, value] = [args[index], args[index + 1]];
    if (value === undefined || !['--design', '--world', '--model', '--world-model', '--trace', '--steps', '--cap', '--facts', '--persona'].includes(flag)) {
      refuse(USAGE, 2);
    }
    if (flag === '--design') {
      values.design.push(value);
    } else {
      values[flag.slice(2)] = value;
    }
  }
  return values;
}

// Reads a world graph the World Graph wrote, and refuses one with no start among its nodes.
function graphed(path) {
  let graph;
  try {
    graph = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    refuse(`${path} is no world graph as JSON. Compile one with world-graph.mjs. ${USAGE}`, 2);
  }
  if (!Array.isArray(graph?.nodes) || !graph.nodes.some((node) => node.id === graph.start)) {
    refuse(`${path} names no start among its nodes. Compile it again with world-graph.mjs. ${USAGE}`, 2);
  }
  // A graph corrected by hand may leave a field out, and an empty one stands in for it.
  const nodes = graph.nodes.map((node) => ({ at: null, leads: [], anywhere: false, hidden: false, from: null, state: {}, each: [], does: [], ...node }));
  return { ...graph, nodes };
}

// Reads a persona: its name from its title, and its picks from its list items, each named with the layer heading
// above it. A link keeps its text alone.
export function persona(text) {
  const name = text.match(/^#\s+(.+)$/m)?.[1].trim() ?? null;
  let layer = null;
  const picks = [];
  for (const row of text.split('\n')) {
    const heading = row.match(/^##\s+(.+)$/);
    if (heading) {
      layer = heading[1].trim();
    }
    const item = row.match(/^\s*-\s+(.+)$/);
    if (item) {
      const pick = item[1].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim();
      picks.push(layer === null ? pick : `${pick} (${layer})`);
    }
  }
  return { name, picks };
}

function count(value, fallback, flag) {
  if (value === undefined) {
    return fallback;
  }
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    refuse(`${flag} takes a whole number of 1 or more. ${USAGE}`, 2);
  }
  return number;
}

if (isEntryPoint(import.meta.url)) {
  const values = flags(process.argv.slice(2));
  if ((values.design.length === 0) === (values.world === undefined) || values.model === undefined || values.trace === undefined) {
    refuse(USAGE, 2);
  }
  const missing = [...values.design, ...(values.world === undefined ? [] : [values.world]), ...(values.persona === undefined ? [] : [values.persona])].find((path) => !existsSync(path));
  if (missing !== undefined) {
    refuse(`${missing} is no file. ${USAGE}`, 2);
  }
  const run = {
    design: values.design.map((path) => readFileSync(path, 'utf8')).join('\n\n'),
    graph: values.world === undefined ? undefined : graphed(values.world),
    model: values.model,
    worldModel: values['world-model'] ?? values.model,
    cap: count(values.cap, DEFAULT_CAP, '--cap'),
    facts: count(values.facts, DEFAULT_FACTS, '--facts'),
    persona: values.persona === undefined ? undefined : persona(readFileSync(values.persona, 'utf8')),
  };
  if (run.persona !== undefined && (run.persona.name === null || run.persona.picks.length === 0 || run.persona.picks.length > MAX_PICKS)) {
    refuse(`${values.persona} is no persona: give it a title and 1 to ${MAX_PICKS} flavor picks as list items, under the layer headings of Game Flavors. ${USAGE}`, 2);
  }
  const steps = count(values.steps, DEFAULT_STEPS, '--steps');
  writeFileSync(values.trace, '');
  let state = { facts: [], long: [], skills: [], tries: [], results: [], frustration: 0, boredom: 0, open: [], last: 'nothing yet, the game has not started', log: [], used: {}, mattered: [], place: null, visited: [], values: {} };
  let ending = `the step limit of ${steps}`;
  for (let number = 1; number <= steps; number += 1) {
    const outcome = step(number, state, run);
    if (outcome.done !== undefined) {
      ending = outcome.done;
      appendFileSync(values.trace, `${JSON.stringify({ step: number, question: outcome.question ?? null, done: outcome.done, open: state.open })}\n`);
      break;
    }
    const { line, used, mattered, place, visited, values: now, facts, long, skills, tries } = outcome;
    appendFileSync(values.trace, `${JSON.stringify(line)}\n`);
    console.log(`${line.step}. ${line.question ?? '(start)'} -> ${line.action} -> ${line.result}`);
    state = {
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
      place,
      visited,
      values: now,
    };
    if (line.end !== null) {
      ending = `the game's end, a ${line.end}`;
      break;
    }
  }
  console.log(`thought-walk: the walk ended at ${ending}. The trace is ${values.trace}.`);
}
