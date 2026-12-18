// The memory of the Thought Walk's player, kept in code: the facts on its mind, the facts in long-term memory, and
// the questions on its mind (The Thought Walk: Memory).
import { TIED, key, same, similar, words } from './words.mjs';

const RECALL = 3;
// How fast a use of a memory fades with its age, ACT-R's base-level decay of 0.5, fit to how people forget.
const DECAY = 0.5;

// A fact's strength at a step, as ACT-R's base-level learning has it: the log of the sum of its uses, each fading as
// a power of its age in steps, so a fact used often or lately is strong, and a fact left alone fades however strong
// it once was. A use is a step the fact was learned, learned again, recalled or tied to the goal, and an important
// fact counts as more than one use at the step it was learned.
export const strength = (fact, now) => Math.log(fact.uses.reduce((sum, at) => sum + (now - at + 1) ** -DECAY, 0));

// A fact a step learned, with its uses at the step: one, plus one for each of what makes it weigh more. A fact the
// player knew already in long-term memory keeps its uses and adds these, the way a known thing is recognized.
export const learnedAt = (text, now, weight, known = undefined) =>
  known === undefined ? { text, step: now, touched: now, uses: Array(weight).fill(now) } : { ...known, touched: now, uses: [...known.uses, ...Array(weight).fill(now)] };

// The facts on the mind with each that serves what matters most held in mind with it: touched and used at the step,
// the way a goal keeps what serves it rehearsed. A fact serves the goal when it shares two words with it.
export const tied = (facts, matters, now) => {
  const goal = words(matters);
  return facts.map((fact) => ([...words(fact.text)].filter((word) => goal.has(word)).length >= TIED ? { ...fact, touched: now, uses: [...fact.uses, now] } : fact));
};

// Adds facts to the mind, and past the cap moves the weakest to long-term memory, the oldest among equals. A fact
// that says the same as one on the mind touches that one and adds its uses to it, and a fact touched at the latest
// step stays, since what the player just learned or recalled is in focus.
export function settle(short, added, cap) {
  const next = [...short];
  const now = Math.max(-Infinity, ...added.map((fact) => fact.touched));
  for (const fact of added) {
    const known = next.findIndex((held) => similar(held.text, fact.text));
    if (known === -1) {
      next.push(fact);
    } else {
      next[known] = { ...next[known], touched: fact.touched, uses: [...next[known].uses, ...fact.uses] };
    }
  }
  const stored = [];
  const fading = (fact) => (fact.touched >= now ? Infinity : strength(fact, now));
  while (next.length > cap) {
    const least = next.reduce((lowest, fact, index) => (fading(fact) < fading(next[lowest]) ? index : lowest), 0);
    stored.push(...next.splice(least, 1));
  }
  return { short: next, stored };
}

// The long-term facts that share the most words with a cue, up to the limit, the stronger first among equals.
// A fact that shares no word stays in long-term memory.
export function recall(long, cue, limit = RECALL) {
  const wanted = words(cue);
  const now = Math.max(0, ...long.flatMap((fact) => fact.uses)) + 1;
  return long
    .map((fact) => ({ fact, shared: [...words(fact.text)].filter((word) => wanted.has(word)).length }))
    .filter(({ shared }) => shared > 0)
    .sort((first, second) => second.shared - first.shared || strength(second.fact, now) - strength(first.fact, now))
    .slice(0, limit)
    .map(({ fact }) => fact);
}

// The facts a cue recalls at a step, touched then and used once more, since a memory recalled grows stronger.
export function recalledAt(long, cue, now) {
  return recall(long, cue).map((fact) => ({ ...fact, touched: now, uses: [...fact.uses, now] }));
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
