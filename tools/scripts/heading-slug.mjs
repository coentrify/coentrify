// The anchor a heading gets, the way GitHub and the wiki slug it: its links read as their text, lower case,
// punctuation dropped and spaces as dashes.
const LINK = /\[([^\]]*)\]\([^)]*\)/g;
const NOT_IN_SLUG = /[^\p{L}\p{M}\p{N}\p{Pc} -]/gu;
const SPACE = / /g;

export function headingSlug(text) {
  return text.replace(LINK, '$1').trim().toLowerCase().replace(NOT_IN_SLUG, '').replace(SPACE, '-');
}
