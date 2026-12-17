#!/usr/bin/env node
// The Thought Walk: runs a player that knows nothing through a game's design, one baby step at a time, and
// writes the trace the Walk Tally reads (The Thought Walk).
//
// usage: thought-walk.mjs --design <file> [--design <file>...] --model <command> [--world-model <command>]
//        --trace <file> [--steps <n>] [--cap <n>]
//
// The player's memory is code: the facts it knows, the questions on its mind, capped at --cap (4 unless given),
// and what just happened. Every step briefs the model fresh with that memory alone, in baby steps: the one
// question most wanted, up to three options to answer it, the pick with what the player expects and any concern,
// and the reading of the result, with how it makes the player feel. The player names apart what matters most for
// what it is trying to do and what it most wants to chase, so a step that chases something else is a distracted
// one, and a question that once mattered most and slipped from the mind is dropped. The world, a model briefed fresh with the design and the walk so far, answers
// each action with only what the player perceives, names each part the design leaves open, and ends the game.
// A model is a shell command that reads its prompt on standard input and prints its reply, such as a local
// model's runner, so any model fits. Past the cap, the question touched least recently is forgotten. The walk ends at
// the game's end, at --steps steps (40 unless given), or when the player has no question left. Each step is a
// line of the trace, written as it goes.
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const USAGE = 'usage: thought-walk.mjs --design <file> [--design <file>...] --model <command> [--world-model <command>] --trace <file> [--steps <n>] [--cap <n>]';
const DEFAULT_STEPS = 40;
const DEFAULT_CAP = 4;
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
  return `Facts you know:\n${list(state.facts)}\n\nQuestions on your mind:\n${numbered(state.open)}\n\nWhat just happened: ${state.last}`;
}

export const prompts = {
  ask: (state) =>
    `${PLAYER}\n\n${memory(state)}\n\nWhich question on your mind matters most for what you are trying to do, and which one do you most want to chase right now? The two can differ. Reply with two lines:\nMATTERS: <the number of a question on your mind, or none>\nQUESTION: <the number of a question on your mind, or a new question of at most 12 words>`,
  options: (state, question) =>
    `${PLAYER}\n\n${memory(state)}\n\nYour question: ${question}\n\nWhat could you do right now to find out? Only what a player can do: look around, move, use controls and things you have seen. Reply with up to ${MAX_OPTIONS} lines:\nOPTION: <one action of at most 10 words>`,
  pick: (state, question, options, matters) =>
    `${PLAYER}\n\n${memory(state)}\n\nYour question: ${question}${matters === null || same(matters, question) ? '' : `\nWhat matters most: ${matters}`}\nYour options:\n${numbered(options)}\n\nWhich one do you do? Reply with ${matters === null || same(matters, question) ? 'three' : 'four'} lines:\nACTION: <the number of the option you pick>\nEXPECT: <what you expect to happen, in at most 12 words>\nCONCERN: <a worry about doing it, in at most 12 words, or none>${matters === null || same(matters, question) ? '' : '\nAIM: <yes if the action brings you closer to what matters most, even by a step on the way, no if it is a side trip>'}`,
  world: (design, log, action) =>
    `You are the world of the game described below. The player does an action, and you describe what the player perceives as a result, in one to three short present-tense sentences. Never hint, never describe what the player did not look at, never mention the description. The game holds only what the description states: never add a thing it leaves out, such as a clock, a time of day, a counter or a label. When the description does not say, give the plainest result and add a line UNDEFINED: <what the description leaves open>. When the game ends, add a line END: win or END: lose.\n\nThe game:\n${design}\n\nThe walk so far:\n${list(log.slice(-HISTORY))}\n\nThe action: ${action}`,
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

// One step of the loop: the question, the options, the pick, the world's answer and the reading of it.
function step(number, state, run) {
  const action = number === 1 ? START : undefined;
  let question = null;
  let options = [];
  let picked = { action: START, expect: 'the game starts', concern: null };
  let matters = null;
  let serves = null;
  const used = { ...state.used };
  if (action === undefined) {
    const focus = ask(run.model, prompts.ask(state));
    matters = pointed(labeled(focus, 'MATTERS')[0], state.open) ?? null;
    const chosen = labeled(focus, 'QUESTION')[0];
    question = pointed(chosen, state.open) ?? chosen ?? state.open[0] ?? null;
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
    const reply = ask(run.model, prompts.pick(state, question, options, matters));
    picked = { action: pointed(labeled(reply, 'ACTION')[0], options) ?? options[0], expect: labeled(reply, 'EXPECT')[0] ?? 'nothing in particular', concern: labeled(reply, 'CONCERN')[0] ?? null };
    // An action that brings the player closer to what matters most serves it, a step on the way included, though the
    // player set out to chase another question. A side trip serves the chased question alone.
    serves = matters !== null && /^\W*y/i.test(labeled(reply, 'AIM')[0] ?? '') ? matters : question;
  }
  const answer = ask(run.worldModel, prompts.world(run.design, state.log, picked.action));
  const result = answer.split('\n').filter((line) => !/^\W*(UNDEFINED|END)\W*:/i.test(line.trim())).join(' ').trim();
  const reading = ask(run.model, prompts.read(state, picked.action, picked.expect, result));
  const answered = labeled(reading, 'ANSWERED')
    .map((value) => pointed(value, state.open))
    .filter((text) => text !== undefined);
  const learned = labeled(reading, 'LEARNED').slice(0, MAX_NEW);
  const added = labeled(reading, 'NEW').slice(0, MAX_NEW);
  const open = state.open.filter((known) => !answered.some((text) => same(known, text)));
  const kept = remember(question !== null && !answered.some((text) => same(text, question)) && !open.some((known) => same(known, question)) ? [...open, question] : open, added, run.cap, used, number);
  const mattered = matters === null ? state.mattered : [...new Set([...state.mattered, key(matters)])];
  return {
    line: {
      step: number,
      matters,
      question,
      serves,
      distracted: matters !== null && serves !== null && !same(matters, serves),
      options,
      action: picked.action,
      expect: picked.expect,
      concern: picked.concern,
      result,
      undefined: labeled(answer, 'UNDEFINED'),
      learned,
      answered,
      new: added,
      feel: labeled(reading, 'FEEL')[0] ?? null,
      surprise: /^y/i.test(labeled(reading, 'SURPRISE')[0] ?? ''),
      open: kept.open,
      forgotten: kept.forgotten,
      dropped: kept.forgotten.filter((text) => mattered.includes(key(text))),
      end: labeled(answer, 'END')[0]?.toLowerCase() ?? null,
    },
    used: kept.used,
    mattered,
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
    if (value === undefined || !['--design', '--model', '--world-model', '--trace', '--steps', '--cap'].includes(flag)) {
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
  if (values.design.length === 0 || values.model === undefined || values.trace === undefined) {
    refuse(USAGE, 2);
  }
  const missing = values.design.find((path) => !existsSync(path));
  if (missing !== undefined) {
    refuse(`${missing} is no file. ${USAGE}`, 2);
  }
  const run = {
    design: values.design.map((path) => readFileSync(path, 'utf8')).join('\n\n'),
    model: values.model,
    worldModel: values['world-model'] ?? values.model,
    cap: count(values.cap, DEFAULT_CAP, '--cap'),
  };
  const steps = count(values.steps, DEFAULT_STEPS, '--steps');
  writeFileSync(values.trace, '');
  let state = { facts: [], open: [], last: 'nothing yet, the game has not started', log: [], used: {}, mattered: [] };
  let ending = `the step limit of ${steps}`;
  for (let number = 1; number <= steps; number += 1) {
    const outcome = step(number, state, run);
    if (outcome.done !== undefined) {
      ending = outcome.done;
      appendFileSync(values.trace, `${JSON.stringify({ step: number, question: outcome.question ?? null, done: outcome.done, open: state.open })}\n`);
      break;
    }
    const { line, used, mattered } = outcome;
    appendFileSync(values.trace, `${JSON.stringify(line)}\n`);
    console.log(`${line.step}. ${line.question ?? '(start)'} -> ${line.action} -> ${line.result}`);
    state = {
      facts: [...state.facts, ...line.learned],
      open: line.open,
      last: `${line.action}: ${line.result}`,
      log: [...state.log, `${line.action}: ${line.result}`],
      used,
      mattered,
    };
    if (line.end !== null) {
      ending = `the game's end, a ${line.end}`;
      break;
    }
  }
  console.log(`thought-walk: the walk ended at ${ending}. The trace is ${values.trace}.`);
}
