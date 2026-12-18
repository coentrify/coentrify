// A persona of the Thought Walk: a short list of flavor picks that reaches only the call that picks what to chase,
// so a persona changes what the player finds interesting and nothing else (The Thought Walk: Personas).

// The most flavor picks a persona holds, so a persona stays a short list of taste.
export const MAX_PICKS = 8;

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
