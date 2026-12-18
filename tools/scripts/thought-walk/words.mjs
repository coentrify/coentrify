// The words of the Thought Walk: how code reads a model's reply and tells whether two texts say the same, so
// memory, struggle and skills compare in code, never by a model (The Thought Walk).

// The share of the shorter text's words that the longer holds when two texts say the same.
const SIMILAR = 0.6;
// The words two questions share to be about the same thing.
export const TIED = 2;
const STOP = new Set('a also an and are as at be but by can do does for from has have here how i if in into is it its just me my no not now of on or really so still that the then there this to was what when where which who why will with yet you your'.split(' '));
const NONE = /^(none|no|nothing|-)?\.?$/i;

// The lines of a reply that open with a label, such as QUESTION:, case aside, a value the model wrapped whole in quotes unwrapped.
export function labeled(reply, label) {
  return reply
    .split('\n')
    .map((line) => line.trim().match(new RegExp(`^\\W*${label}\\W*:\\s*(.*)$`, 'i'))?.[1]?.trim().replace(/^"([^"]*)"$/, '$1'))
    .filter((value) => value !== undefined && value !== '' && !NONE.test(value));
}

export const list = (items) => (items.length === 0 ? '- nothing yet' : items.map((item) => `- ${item}`).join('\n'));
export const numbered = (items) => (items.length === 0 ? '- nothing yet' : items.map((item, index) => `${index + 1}. ${item}`).join('\n'));

// A small model points at an item by its number more reliably than it repeats its words, so the questions on
// the mind and the options stand numbered, and a reply names a number.
export function pointed(value, items) {
  const number = Number(value?.match(/^\s*(\d+)\b/)?.[1]);
  return Number.isInteger(number) && number >= 1 && number <= items.length ? items[number - 1] : undefined;
}

export const same = (first, second) => first.trim().toLowerCase() === second.trim().toLowerCase();
export const key = (text) => text.trim().toLowerCase();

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

// Whether two questions are about the same thing: alike, or sharing two words, such as a locked shed asked about in
// many ways.
export function related(first, second) {
  return similar(first, second) || [...words(first)].filter((word) => words(second).has(word)).length >= TIED;
}

// Whether two moves are the same move: the same verb, the first word, and one more word in common, so a chop of one
// tree and a chop of the next are one move, while a look at a stump is another.
export function alike(first, second) {
  const verb = (text) => text.trim().toLowerCase().match(/[a-z]+/)?.[0];
  const shared = [...words(first)].filter((word) => words(second).has(word) && word !== verb(first));
  return verb(first) !== undefined && verb(first) === verb(second) && shared.length >= 1;
}
