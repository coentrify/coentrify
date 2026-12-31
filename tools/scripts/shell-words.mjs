// Shell Words: reads a shell command into its simple commands, each a list of its words with the quotes read,
// for a gate that judges which program a command runs, never the text it names.
//
// usage: import { programWords, simpleCommands } from './shell-words.mjs'
//
// - A command splits at ;, &, |, &&, ||, a newline and a parenthesis, and a word ends at a space or a tab.
// - A word reads its quotes and its escapes: 'a b', "a b" and a\ b are each one word, a b.
// - A command substitution, $(...) or `...`, quoted or not, is read as commands of its own.
// - A shell's -c script and an eval's words are read as commands of their own.
// - The body of a loop, a condition, a case, a group and a function is read, and programWords drops the do, the then or
//   the brace before a command.
// - A variable the text sets itself is filled in, with each value it can have, so one command in a loop over three names is
//   read as three. A word that holds anything else, such as $1, stays as it is written, and isUnread says so.
// - A heredoc's text is left out, unless the command that opens it runs a shell, which runs the text.
// - Arithmetic, a comment and the target of a redirect are no words.

export const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh', 'fish']);
// The programs that run the command after them: the options of each that take a value, short and long, and how many words it
// reads before the command, such as the duration of a timeout.
const WRAPPERS = {
  caffeinate: { short: 'tw' },
  command: {},
  doas: { short: 'Cu' },
  env: { short: 'CSu', long: ['chdir', 'unset'] },
  exec: { short: 'a' },
  flock: { short: 'Ew', long: ['conflict-exit-code', 'timeout', 'wait'], reads: 1 },
  ionice: { short: 'cn', long: ['class', 'classdata'] },
  nice: { short: 'n', long: ['adjustment'] },
  nohup: {},
  setsid: {},
  stdbuf: { short: 'eio', long: ['error', 'input', 'output'] },
  sudo: { short: 'CDRTUghprtu', long: ['chdir', 'chroot', 'close-from', 'command-timeout', 'group', 'host', 'other-user', 'prompt', 'role', 'type', 'user'] },
  time: { short: 'fo', long: ['format', 'output'] },
  timeout: { short: 'ks', long: ['kill-after', 'signal'], reads: 1 },
  xargs: { short: 'EILPadns', long: ['arg-file', 'delimiter', 'max-args', 'max-chars', 'max-lines', 'max-procs'] },
};
// What can stand before a command in the body of a loop, a condition or a group.
const KEYWORDS = new Set(['if', 'then', 'elif', 'else', 'while', 'until', 'do', '!', '{', 'coproc']);
const SETTERS = new Set(['export', 'declare', 'typeset', 'local', 'readonly']);
const ASSIGNMENT = /^([A-Za-z_][A-Za-z0-9_]*)=/;
const HEREDOC = /^<<-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1/;
const SUBSTITUTED = '\0';
const UNREAD = /\0|\$[\w{@*#?!$-]/;
// A variable of the text is marked by its name: one in double quotes stays in its word, and a plain one splits it at a space.
const VARIABLE = /^\$(?:\{([A-Za-z_][A-Za-z0-9_]*)\}|([A-Za-z_][A-Za-z0-9_]*))/;
const IN_QUOTES = '\x01';
const PLAIN = '\x02';
const END = '\x03';
const SPLIT = '\x04';
const MARKED = /([\x01\x02])([A-Za-z0-9_]+)\x03/g;
// The most readings of one command. One with more, such as in two long loops, keeps its variables unread.
const MOST_READINGS = 500;

export function basename(word) {
  return word.slice(word.lastIndexOf('/') + 1);
}

// Whether a word holds something only the run knows, such as $1 or what another command prints.
export const isUnread = (word) => UNREAD.test(word);

// Whether an option of a wrapper takes the next word as its value: --user me does, and --user=me, -n10 and -oL hold theirs.
function takesNext(word, { short = '', long = [] }) {
  if (word.startsWith('--')) {
    return long.includes(word.slice(2));
  }
  const letters = [...word.slice(1)];
  const first = letters.findIndex((letter) => short.includes(letter));
  return first !== -1 && first === letters.length - 1;
}

// The index past a wrapper's options with their values, its assignments and the words it reads before its command.
function pastWrapper(words, start) {
  const wrapper = WRAPPERS[basename(words[start])];
  let at = start + 1;
  while (at < words.length && words[at] !== '--' && (words[at].startsWith('-') || ASSIGNMENT.test(words[at]))) {
    at += words[at].startsWith('-') && takesNext(words[at], wrapper) ? 2 : 1;
  }
  return at + (words[at] === '--' ? 1 : 0) + (wrapper.reads ?? 0);
}

// The words of a command past the do or the then before it, its assignments and its wrappers, such as env, sudo and
// timeout with their options.
export function programWords(words) {
  let at = 0;
  while (at < words.length) {
    const word = words[at];
    if (ASSIGNMENT.test(word) || KEYWORDS.has(word)) {
      at += 1;
    } else if (Object.hasOwn(WRAPPERS, basename(word))) {
      at = pastWrapper(words, at);
    } else {
      break;
    }
  }
  return words.slice(at);
}

// The end of the arithmetic that opens at the index, $(( or ((, past its closing )).
function arithmeticEnd(text, index) {
  let depth = 0;
  for (let at = index; at < text.length; at += 1) {
    if (text[at] === '(') {
      depth += 1;
    } else if (text[at] === ')' && (depth -= 1) === 0) {
      return at + 1;
    }
  }
  return text.length;
}

const read = (text) => scan(text, 0, undefined).commands;
// A text a shell reads a second time, where a variable filled in the first time stands without its quotes.
const readAgain = (text) => read(text.replaceAll(IN_QUOTES, PLAIN));

// The commands a finished command adds: itself, and the script of a shell's -c or an eval's words.
function nested(words) {
  const program = programWords(words);
  const name = basename(program[0] ?? '');
  if (SHELLS.has(name)) {
    const flag = program.findIndex((word, at) => at > 0 && /^-[a-z]*c[a-z]*$/.test(word));
    return flag !== -1 && program[flag + 1] !== undefined ? readAgain(program[flag + 1]) : [];
  }
  return name === 'eval' ? readAgain(program.slice(1).join(' ')) : [];
}

// Reads the text from the index into commands, up to its end, or up to the ) that closes a substitution.
function scan(text, start, closing) {
  const commands = [];
  let words = [];
  let word = null;
  let pending = [];
  let dropNext = false;
  let index = start;

  const endWord = () => {
    if (word !== null) {
      if (!dropNext) {
        words.push(word);
      }
      dropNext = false;
    }
    word = null;
  };
  const endCommand = () => {
    endWord();
    if (words.length > 0) {
      commands.push(words, ...nested(words));
    }
    words = [];
  };
  const append = (chars) => {
    word = (word ?? '') + chars;
  };
  // Reads the character at the index into the word, or the variable that opens there, and returns the index past it.
  const character = (at, mark) => {
    const match = text[at] === '$' ? text.slice(at, at + 200).match(VARIABLE) : null;
    append(match ? `${mark}${match[1] ?? match[2]}${END}` : text[at]);
    return at + (match ? match[0].length : 1);
  };
  const substitution = (from) => {
    const inner = scan(text, from, ')');
    commands.push(...inner.commands);
    append(SUBSTITUTED);
    return inner.end;
  };
  const backticks = (from) => {
    let at = from;
    let body = '';
    while (at < text.length && text[at] !== '`') {
      body += text[at] === '\\' ? text[++at] ?? '' : text[at];
      at += 1;
    }
    commands.push(...read(body));
    append(SUBSTITUTED);
    return at + 1;
  };
  const doubleQuoted = (from) => {
    let at = from;
    append('');
    while (at < text.length && text[at] !== '"') {
      if (text[at] === '\\' && '$`"\\\n'.includes(text[at + 1])) {
        append(text[at + 1] === '\n' ? '' : text[at + 1]);
        at += 2;
      } else if (text.startsWith('$((', at)) {
        const end = arithmeticEnd(text, at + 1);
        append(text.slice(at, end));
        at = end;
      } else if (text.startsWith('$(', at)) {
        at = substitution(at + 2);
      } else if (text[at] === '`') {
        at = backticks(at + 1);
      } else {
        at = character(at, IN_QUOTES);
      }
    }
    return at + 1;
  };
  const heredocBodies = () => {
    for (const { delimiter, run } of pending) {
      let body = '';
      while (index < text.length) {
        const end = text.indexOf('\n', index);
        const stop = end === -1 ? text.length : end + 1;
        const line = text.slice(index, end === -1 ? text.length : end);
        index = stop;
        if (line.trim() === delimiter) {
          break;
        }
        body += `${line}\n`;
      }
      if (run) {
        commands.push(...read(body));
      }
    }
    pending = [];
  };

  while (index < text.length) {
    const char = text[index];
    if (closing && char === closing) {
      endCommand();
      return { commands, end: index + 1 };
    }
    if (char === "'") {
      const end = text.indexOf("'", index + 1);
      append(text.slice(index + 1, end === -1 ? text.length : end));
      index = end === -1 ? text.length : end + 1;
    } else if (char === '"') {
      index = doubleQuoted(index + 1);
    } else if (char === '`') {
      index = backticks(index + 1);
    } else if (char === '\\') {
      if (text[index + 1] !== '\n') {
        append(text[index + 1] ?? '');
      }
      index += 2;
    } else if (text.startsWith('$((', index) || (word === null && text.startsWith('((', index))) {
      const end = arithmeticEnd(text, index + (text[index] === '$' ? 1 : 0));
      append(text.slice(index, end));
      index = end;
    } else if (text.startsWith('$(', index)) {
      index = substitution(index + 2);
    } else if (char === '#' && word === null) {
      const end = text.indexOf('\n', index);
      index = end === -1 ? text.length : end;
    } else if (text.startsWith('<<', index) && !text.startsWith('<<<', index) && HEREDOC.test(text.slice(index))) {
      const match = text.slice(index).match(HEREDOC);
      endWord();
      const program = basename(programWords(words)[0] ?? '');
      pending.push({ delimiter: match[2], run: SHELLS.has(program) || program === 'eval' });
      index += match[0].length;
    } else if (char === '<' || char === '>') {
      if (word !== null && /^\d+$/.test(word)) {
        word = null;
      }
      endWord();
      index += 1;
      while (text[index] === '>' || text[index] === '<' || text[index] === '&' || text[index] === '|') {
        index += 1;
      }
      if (/\d/.test(text[index] ?? '') && text[index - 1] === '&') {
        index += 1;
      } else {
        dropNext = true;
      }
    } else if (char === '\n') {
      endCommand();
      index += 1;
      heredocBodies();
    } else if (';&|()'.includes(char)) {
      endCommand();
      index += 1;
    } else if (char === ' ' || char === '\t') {
      endWord();
      index += 1;
    } else {
      index = character(index, PLAIN);
    }
  }
  endCommand();
  return { commands, end: index };
}

// The readings of a command's words, one for each way to fill in the variables whose values are known.
function readings(words, values) {
  const names = [...new Set(words.flatMap((word) => [...word.matchAll(MARKED)].map((match) => match[2])))].filter((name) => values.has(name));
  const isTooMany = names.reduce((count, name) => count * values.get(name).size, 1) > MOST_READINGS;
  let ways = [new Map()];
  for (const name of isTooMany ? [] : names) {
    ways = ways.flatMap((way) => [...values.get(name)].map((value) => new Map([...way, [name, value]])));
  }
  const filled = (word, way) =>
    word.replace(MARKED, (_, mark, name) => {
      const value = way.get(name) ?? `$${name}`;
      return mark === PLAIN ? value.replace(/\s+/g, SPLIT) : value;
    });
  return ways.map((way) => words.flatMap((word) => (word.includes(PLAIN) ? filled(word, way).split(SPLIT).filter(Boolean) : [filled(word, way)])));
}

// The commands with their variables filled in. Each value a variable was given stays, since a condition can leave any.
function fillIn(commands) {
  const values = new Map();
  const set = (name, found) => {
    values.set(name, new Set([...(values.get(name) ?? []), ...found].slice(0, MOST_READINGS + 1)));
  };
  return commands.flatMap((words) => {
    const first = words.findIndex((word) => !KEYWORDS.has(word));
    const own = first === -1 ? [] : words.slice(first);
    if (own[0] === 'for' && own[2] === 'in') {
      set(own[1], own.slice(3).flatMap((word) => readings([word], values).flat()));
      return [];
    }
    const settings = own.every((word) => ASSIGNMENT.test(word)) ? own : SETTERS.has(own[0]) ? own.filter((word) => ASSIGNMENT.test(word)) : [];
    for (const setting of settings) {
      const [start, name] = setting.match(ASSIGNMENT);
      set(name, readings([setting.slice(start.length).replaceAll(PLAIN, IN_QUOTES)], values).flat());
    }
    return readings(words, values);
  });
}

// Every simple command the text runs, each a list of its words, nested ones included.
export const simpleCommands = (text) => fillIn(read(text));
