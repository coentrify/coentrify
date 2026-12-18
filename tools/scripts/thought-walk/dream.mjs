// Dream walking: the world is dreamed up as the player plays, from a seed of keywords, limits and flavor picks. The
// world offers a few outcomes for each action, a judge picks the one most entertaining in the long run, and the facts
// of the picked outcome join the world in code, so the world grows ahead of the player and never contradicts itself
// (The Thought Walk: Dream Walking).
import { ask } from './model.mjs';
import { MAX_OUTCOMES, prompts } from './prompts.mjs';
import { labeled, pointed, similar, words } from './words.mjs';

// The hopes the player keeps in mind, the latest last.
export const MAX_HOPES = 4;
// The judge's latest kinds of pick it is told, so it sees a run of granted wishes.
const MAX_KINDS = 6;
const SECTIONS = ['keywords', 'limits', 'flavors'];

// Reads a seed: its name from its title, and its keywords, limits and flavor picks from the list items under those
// headings. A link keeps its text alone.
export function seed(text) {
  const found = { name: text.match(/^#\s+(.+)$/m)?.[1].trim() ?? null, keywords: [], limits: [], flavors: [] };
  let section = null;
  for (const row of text.split('\n')) {
    const heading = row.match(/^##\s+(.+)$/);
    if (heading) {
      section = SECTIONS.find((name) => heading[1].trim().toLowerCase() === name) ?? null;
    }
    const item = row.match(/^\s*-\s+(.+)$/);
    if (item && section !== null) {
      found[section].push(item[1].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim());
    }
  }
  return found;
}

// An outcome from its line: what the player perceives, then the facts it fixes, apart by a bar.
export function outcome(line) {
  const [result, ...facts] = line
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);
  return { result: result ?? '', facts };
}

// The keywords of a seed that no fact of the world holds yet, a thread the game owes the player: a keyword is in the
// world once a fact holds half its words or more, such as a lost ship in a fact that names the lost ship.
export function unmet(keywords, world) {
  return keywords.filter((keyword) => {
    const wanted = [...words(keyword)];
    return !world.some((fact) => {
      const held = words(fact);
      return wanted.length > 0 && wanted.filter((word) => held.has(word)).length * 2 >= wanted.length;
    });
  });
}

// The kind of a judge's answer on the player's hopes: fulfilled, delayed, twisted, or null.
const kind = (value) => ({ fulfill: 'fulfilled', delay: 'delayed', twist: 'twisted' })[(value ?? '').toLowerCase().match(/fulfill|delay|twist/)?.[0]] ?? null;

// The world dreamed for an action: the outcomes offered, the one the judge picks, and the world with its new facts,
// each fact that says the same as a known one left out.
export function dreamed(run, state, action) {
  const outcomes = labeled(ask(run.worldModel, prompts.dream(run.seed, state.dreamt, state.log, action, unmet(run.seed.keywords, state.dreamt))), 'OUTCOME')
    .map(outcome)
    .filter((each) => each.result !== '')
    .slice(0, MAX_OUTCOMES);
  if (outcomes.length === 0) {
    return { result: 'Nothing happens.', undefined: [], end: null, dream: { outcomes: [], pick: null, hope: null, why: null, added: [] }, dreamt: state.dreamt };
  }
  const verdict = ask(run.worldModel, prompts.judge(run.seed, state.hopes, state, outcomes.map((each) => each.result), action, unmet(run.seed.keywords, state.dreamt), (state.kinds ?? []).slice(-MAX_KINDS)));
  const picked = pointed(labeled(verdict, 'PICK')[0], outcomes) ?? outcomes[0];
  const added = picked.facts.filter((fact, index) => !state.dreamt.some((known) => similar(known, fact)) && !picked.facts.slice(0, index).some((earlier) => similar(earlier, fact)));
  return {
    result: picked.result,
    undefined: [],
    end: null,
    dream: { outcomes: outcomes.map((each) => each.result), pick: outcomes.indexOf(picked) + 1, hope: kind(labeled(verdict, 'HOPE')[0]), why: labeled(verdict, 'WHY')[0] ?? null, added },
    dreamt: [...state.dreamt, ...added],
  };
}

// The grown world as a draft design: the seed's name, its keywords and limits, and every fact the walk fixed, a
// design file the walk on a made world and the World Graph take.
export function design(planted, dreamt) {
  const items = (rows) => (rows.length === 0 ? '- nothing yet' : rows.map((row) => `- ${row}`).join('\n'));
  return `# ${planted.name}\n\nA draft design dreamed by a thought walk from its seed: ${planted.keywords.join(', ')}.\n\n## Limits\n\n${items(planted.limits)}\n\n## The World\n\n${items(dreamt)}\n`;
}
