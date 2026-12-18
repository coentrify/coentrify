// The skills of the Thought Walk's player, kept in code: a move that works alike twice becomes a skill, and a
// confirmed skill runs as a habit that continues its own move with no model call for the pick (The Thought Walk:
// Skills).
import { alike, same, similar } from './words.mjs';

// The times a move works alike before it counts as a confirmed skill.
const CONFIRM = 2;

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

// Whether a habit missed: its result is not its skill's, or the step gives a question up, a routine getting nowhere.
export const missed = (skill, result, gaveUp) => skill !== undefined && (!similar(skill.result, result) || gaveUp.length > 0);

// The skills after a step. A move works when it answered a question and its result surprised no one. A move alike to
// a skill's that works with a result alike wins once more, and any other working move starts a skill of one win,
// confirmed once it wins again, so no skill compiles from one lucky success. Only a deliberate pick wins, so a habit
// never feeds itself. A habit that missed loses a win, so a habit that stops working falls back to a pick.
export function learn(skills, action, result, worked, habit, miss) {
  const next = skills.map((each) => ({ ...each }));
  if (habit !== undefined) {
    const ran = next.find((each) => same(each.action, habit.action));
    if (miss && ran !== undefined) {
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
