// Reads a session's transcript from its end, in pieces, for the hooks that judge the latest stretch of it.
//
// A transcript grows for as long as its session runs, and Node refuses a string past 512 MB, so no hook reads the
// file whole. A hook takes the entries it needs, the latest first, and stops. A line longer than any entry a session
// writes is skipped, and so is a line that is no JSON, such as one still being written.
import { closeSync, existsSync, fstatSync, openSync, readSync } from 'node:fs';

const PIECE = 1024 * 1024;
const LONGEST_LINE = 128 * PIECE;
const NEWLINE = 10;

function pieceOf(file, from, size) {
  const piece = Buffer.alloc(size);
  let filled = 0;
  while (filled < size) {
    const read = readSync(file, piece, filled, size - filled, from + filled);
    if (read === 0) {
      break;
    }
    filled += read;
  }
  return piece.subarray(0, filled);
}

// The lines of a file as bytes, the last one first.
function* linesFromEnd(path) {
  const file = openSync(path, 'r');
  try {
    let parts = [];
    let length = 0;
    const line = (head) => {
      const whole = length + head.length > LONGEST_LINE ? Buffer.alloc(0) : Buffer.concat([head, ...parts.toReversed()]);
      parts = [];
      length = 0;
      return whole;
    };
    for (let end = fstatSync(file).size; end > 0; end -= Math.min(PIECE, end)) {
      const size = Math.min(PIECE, end);
      let piece = pieceOf(file, end - size, size);
      for (let at = piece.lastIndexOf(NEWLINE); at !== -1; at = piece.lastIndexOf(NEWLINE)) {
        yield line(piece.subarray(at + 1));
        piece = piece.subarray(0, at);
      }
      length += piece.length;
      if (length <= LONGEST_LINE) {
        parts.push(piece);
      } else {
        parts = [];
      }
    }
    yield line(Buffer.alloc(0));
  } finally {
    closeSync(file);
  }
}

// The lines of a file as bytes, the first one first.
function* linesFromStart(path) {
  const file = openSync(path, 'r');
  try {
    const { size } = fstatSync(file);
    let parts = [];
    let length = 0;
    for (let from = 0; from < size; from += PIECE) {
      let piece = pieceOf(file, from, Math.min(PIECE, size - from));
      for (let at = piece.indexOf(NEWLINE); at !== -1; at = piece.indexOf(NEWLINE)) {
        yield length > LONGEST_LINE ? Buffer.alloc(0) : Buffer.concat([...parts, piece.subarray(0, at)]);
        parts = [];
        length = 0;
        piece = piece.subarray(at + 1);
      }
      length += piece.length;
      parts = length <= LONGEST_LINE ? [...parts, piece] : [];
    }
    yield Buffer.concat(parts);
  } finally {
    closeSync(file);
  }
}

// The entries among the lines, of those that hold one of the words when words are given. Only such a line is parsed,
// which keeps a walk through a long transcript fast.
function* entriesAmong(lines, words) {
  for (const line of lines) {
    if (line.length === 0 || (words.length > 0 && !words.some((word) => line.includes(word)))) {
      continue;
    }
    let entry;
    try {
      entry = JSON.parse(line.toString('utf8'));
    } catch {
      continue;
    }
    if (entry !== null && typeof entry === 'object') {
      yield entry;
    }
  }
}

const isThere = (path) => typeof path === 'string' && path !== '' && existsSync(path);

// The entries of a transcript, the latest first, none for a missing file.
export function* entriesFromEnd(path, ...words) {
  if (isThere(path)) {
    yield* entriesAmong(linesFromEnd(path), words);
  }
}

// The first entry of a transcript that fits, or undefined.
export function firstEntry(path, fits) {
  for (const entry of isThere(path) ? entriesAmong(linesFromStart(path), []) : []) {
    if (fits(entry)) {
      return entry;
    }
  }
  return undefined;
}

// The words of an entry's text parts, its tool calls and results left out.
export function textOf(entry) {
  const content = entry.message?.content;
  return typeof content === 'string'
    ? content
    : (Array.isArray(content) ? content : []).filter((part) => part?.type === 'text').map((part) => part.text ?? '').join('\n');
}

// The reply that ends the turn: the hook's own field, or else the last reply in the transcript.
export function lastReply(payload) {
  if (typeof payload.last_assistant_message === 'string') {
    return payload.last_assistant_message;
  }
  for (const entry of entriesFromEnd(payload.transcript_path, '"assistant"')) {
    const text = entry.type === 'assistant' ? textOf(entry) : '';
    if (text !== '') {
      return text;
    }
  }
  return '';
}
