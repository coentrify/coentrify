// The prompts of the Thought Walk: each step briefs a model fresh with the player's memory alone, in baby steps,
// and the world answers from the design or a graph (The Thought Walk).
import { moods } from './struggle.mjs';
import { list, numbered, same } from './words.mjs';

export const MAX_OPTIONS = 3;
export const MAX_NEW = 2;
export const HISTORY = 12;
export const MAX_OUTCOMES = 3;

const PLAYER = 'You play a video game you have never played before. You know only what is written here.';

// The player's memory as a brief: the facts on its mind, its questions, what just happened and any feeling strong
// enough to tell.
function brief(state) {
  const mood = moods(state);
  return `Facts you know:\n${list(state.facts.map((fact) => fact.text))}\n\nQuestions on your mind:\n${numbered(state.open)}\n\nWhat just happened: ${state.last}${mood.length === 0 ? '' : `\n\nHow the struggle leaves you: ${mood.join(', and ')}.`}`;
}

export const prompts = {
  ask: (state) =>
    `${PLAYER}\n\n${brief(state)}\n\nWhich question on your mind matters most for what you are trying to do, and which one do you most want to chase right now? The two can differ. Does a fact you know already answer a question on your mind? Reply with three lines:\nMATTERS: <the number of a question on your mind, or none>\nQUESTION: <the number of a question on your mind, or a new question of at most 12 words>\nSETTLED: <the number of a question on your mind that a fact you know already answers, or none>`,
  chase: (state, matters, taste) =>
    `${PLAYER}\n\n${brief(state)}${matters === null ? '' : `\n\nWhat matters most: ${matters}`}\n\nYour taste in games:\n${list(taste)}\n\nWhich question do you most want to chase right now? It can differ from what matters most. Your taste can pull you toward a thing you perceived that no question on your mind asks about yet: then it is a new question about it. Reply with one line:\nQUESTION: <the number of a question on your mind, or a new question of at most 12 words>`,
  aim: (matters, action) =>
    `A player of a video game wants to know: ${matters}\nThe player does: ${action}\n\nDoes the action help with that, even by a step on the way, such as moving toward a thing or searching where it may be, or is it a side trip for something else? Reply with one line:\nAIM: yes or no`,
  options: (state, question) =>
    `${PLAYER}\n\n${brief(state)}\n\nYour question: ${question}\n\nWhat could you do right now to find out? Only what a player can do: look around, move, use controls and things you have seen. Each option is one action done once, such as one chop, never a batch of repeats. Reply with up to ${MAX_OPTIONS} lines:\nOPTION: <one action of at most 10 words>`,
  pick: (state, question, options, matters) =>
    `${PLAYER}\n\n${brief(state)}\n\nYour question: ${question}${matters === null || same(matters, question) ? '' : `\nWhat matters most: ${matters}`}\nYour options:\n${numbered(options)}\n\nWhich one do you do? Reply with three lines:\nACTION: <the number of the option you pick>\nEXPECT: <what you expect to happen, in at most 12 words>\nCONCERN: <a worry about doing it, in at most 12 words, or none>`,
  world: (design, log, action) =>
    `You are the world of the game described below. The player does an action, and you describe what the player perceives as a result, in one to three short present-tense sentences. Never hint, never describe what the player did not look at, never mention the description. The game holds only what the description states: never add a thing it leaves out, such as a clock, a time of day, a counter or a label. When the description does not say, give the plainest result and add a line UNDEFINED: <what the description leaves open>. A move along a way toward the next place the description names arrives there, when the description leaves the distance open, and names the distance open. An action that asks for many repeats, such as chopping every tree, plays only its first. When the game ends, add a line END: win or END: lose.\n\nThe game:\n${design}\n\nThe walk so far:\n${list(log.slice(-HISTORY))}\n\nThe action: ${action}`,
  route: (place, within, action) =>
    `A player in a video game stands at ${place}. Within reach:\n${numbered(within)}\n\nThe player does: ${action}\n\nWhich thing within reach does the action act on, and how? Reply with two lines:\nTARGET: <the number of a thing within reach, or none if it acts on nothing within reach>\nKIND: <look to see, read, check or examine it; go to move to it; use to act on it in any other way>`,
  rules: (node, held, log, action) =>
    `You are the rules of one thing in a video game. The thing: ${node.name}. ${node.is}\nIts rules:\n${list(node.does)}\nThe values within reach now:\n${list(held)}\n\nThe walk so far:\n${list(log.slice(-HISTORY))}\n\nThe player does: ${action}\n\nDescribe what the player perceives as a result, in one or two short present-tense sentences, from this thing and its rules alone, never adding anything they do not state. Add a line SET: <id>.<name> = <value> for each value within reach the result changes. When they do not say what happens, reply with a line UNDEFINED: <what they leave open> alone. When the game ends, add a line END: win or END: lose.`,
  passing: (each, held, action, result) =>
    `You keep the ongoing rules of a video game, the ones that run on their own as time passes:\n${list(each)}\nThe values now:\n${list(held)}\n\nThe player just did: ${action}\nThe result: ${result}\n\nJudge first how long that takes in the game, such as seconds to look at a thing and minutes to walk a path, and run the ongoing rules for that long. Reply with a line SET: <id>.<name> = <value> for each value the ongoing rules change, as many as fit, or SET: none.`,
  read: (state, action, expect, result, dreaming = false) =>
    `${PLAYER}\n\n${brief(state)}\n\nYou did: ${action}\nYou expected: ${expect}\nYou perceive: ${result}\n\nReply with lines, as many of each as fit, LEARNED and NEW at most ${MAX_NEW}:\nLEARNED: <a fact you now know, in at most 12 words>\nANSWERED: <the number of a question on your mind that this answers>\nNEW: <a new question of at most 12 words, never one already on your mind>\nFEEL: <how this makes you feel, in a few words>\nSURPRISE: yes or no${dreaming ? '\nHOPE: <what you hope or dream will happen in this game, in at most 12 words>' : ''}`,
  dream: (seed, world, log, action, owed = []) =>
    `You dream up the world of a new video game while a player plays it. The seed of the game: ${seed.name}.\nKeywords:\n${list(seed.keywords)}\nLimits, never broken:\n${list(seed.limits)}\nFlavors:\n${list(seed.flavors)}\n\nThe world so far, every fact fixed:\n${list(world)}${owed.length === 0 ? '' : `\nNot yet in the world, threads of the seed the game owes the player:\n${list(owed)}`}\n\nThe walk so far:\n${list(log.slice(-HISTORY))}\n\nThe player does: ${action}\n\nOffer up to ${MAX_OUTCOMES} outcomes that differ, each what the player perceives in one to three short present-tense sentences, within the limits and never against a fact of the world so far, with the new facts of the world it fixes, such as what stands where and what a thing does. An outcome can bring a thread the game owes into the world, or widen it past the place at hand. An action that asks for many repeats plays only its first. Reply with up to ${MAX_OUTCOMES} lines:\nOUTCOME: <what the player perceives> | <a new fact of the world> | <another new fact>`,
  judge: (seed, hopes, struggle, outcomes, action, owed = [], kinds = []) =>
    `You judge the outcomes of an action in a video game being dreamed up, for what entertains the player most over the long run of the game, never only the next minute. The seed of the game: ${seed.name}.\nLimits, never broken:\n${list(seed.limits)}\n\nWhat the player hopes:\n${list(hopes)}\nHow the player feels: ${moods(struggle).join(', and ') || 'at ease'}.${owed.length === 0 ? '' : `\nNot yet in the world, threads of the seed the game owes the player:\n${list(owed)}`}${kinds.length === 0 ? '' : `\nYour latest picks for the hopes: ${kinds.map((each) => each ?? 'none').join(', ')}.`}\n\nThe player does: ${action}\nThe outcomes:\n${numbered(outcomes)}\n\nA reward that comes as expected every time stops landing, a gap the player can see draws the player on, what repeats loses its pull, a player who cannot steer the outcome gives up, and progress near a goal pulls hardest. A thread the seed promised and the game has not brought pulls the long run, and a run of granted wishes stops landing, while a gap that never closes turns to frustration, so a payoff is due after a run of twists and delays. Fulfill a hope, delay it to build anticipation, or twist it into a surprise, whichever serves the long run. Never pick an outcome that breaks a limit. Reply with three lines:\nPICK: <the number of the outcome>\nHOPE: fulfilled, delayed, twisted or none\nWHY: <in at most 15 words>`,
};
