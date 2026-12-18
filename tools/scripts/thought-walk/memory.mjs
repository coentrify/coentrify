// The memory of the Thought Walk's player, kept in code: the facts on its mind, the facts in long-term memory, and
// the questions on its mind (The Thought Walk: Memory).
import { key, same, similar, words } from './words.mjs';

const RECALL = 3;
// A point of a fact's weight keeps it on the mind as long as this many steps of freshness.
const WEIGHT_STEPS = 4;
// The most a fact weighs, so no fact stays on the mind for good.
export const MAX_WEIGHT = 4;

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

// The facts a cue recalls at a step, touched then and one weight stronger, up to the most a fact weighs, since a
// memory recalled grows stronger.
export function recalledAt(long, cue, now) {
  return recall(long, cue).map((fact) => ({ ...fact, touched: now, weight: Math.min(fact.weight + 1, MAX_WEIGHT) }));
}

// A step named a question as mattering most keeps it on the mind as long as this many steps of freshness.
const STAKE_STEPS = 2;
// The most steps a question is counted as mattering most, so no question stays on the mind for good.
export const MAX_STAKES = 3;

// Adds new questions to the memory, and past the cap forgets the one least fresh for its stakes: the step the player
// last touched it, by asking, chasing, naming it as mattering most or adding it, plus two steps for each step it
// mattered most, up to three. A goal that mattered stays through a run of fresh asides, and one left alone slips.
export function remember(open, added, cap, used, now, stakes = {}) {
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
    const fresh = (question) => (touched[key(question)] ?? 0) + STAKE_STEPS * Math.min(stakes[key(question)] ?? 0, MAX_STAKES);
    const stalest = next.reduce((oldest, question, index) => (fresh(question) < fresh(next[oldest]) ? index : oldest), 0);
    forgotten.push(...next.splice(stalest, 1));
  }
  return { open: next, forgotten, used: touched };
}
