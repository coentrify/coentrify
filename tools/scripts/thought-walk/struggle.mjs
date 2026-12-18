// The struggle of the Thought Walk's player, kept in code: fruitless tries, the questions given up, and two
// feelings that build and fade (The Thought Walk: Struggle).
import { related, same, similar } from './words.mjs';

// The failed tries at a question, rephrasings counted, before the player gives it up.
const GIVE_UP = 4;
// What a feeling keeps of itself from one step to the next.
const FADE = 0.7;
// How strong a feeling is before the player is told of it.
const FELT = 1.5;

// The feelings strong enough to tell the player, from the struggle code keeps.
export function moods(state) {
  return [
    ...((state.frustration ?? 0) >= FELT ? ['frustrated, since your recent tries answered nothing'] : []),
    ...((state.boredom ?? 0) >= FELT ? ['bored, since what you see keeps repeating'] : []),
  ];
}

// The struggle after a step. A try is fruitless when the world answers nothing new, whatever the player tried, and
// tries at related questions count together, so a dead end is given up, since outcomes the player cannot steer lead
// to passivity (Controllability). Frustration builds on a step whose chased question stays unanswered, and halves
// when a question is answered. Boredom builds on a result alike to an earlier one, since a stimulus that repeats
// loses its pull (Habituation).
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
