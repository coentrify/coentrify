// Shell Words: reads a shell command into its simple commands, each a list of its words with the quotes read,
// for a gate that judges which program a command runs, never the text it names.
//
// usage: import { simpleCommands } from './shell-words.mjs'
//
// - A command splits at ;, &, |, &&, ||, a newline and a parenthesis, and a word ends at a space or a tab.
// - A word reads its quotes and its escapes: 'a b', "a b" and a\ b are each one word, a b.
// - A command substitution, $(...) or `...`, quoted or not, is read as commands of its own.
// - A shell's -c script and an eval's words are read as commands of their own.
// - A heredoc's text is left out, unless the command that opens it runs a shell, which runs the text.
// - Arithmetic, a comment and the target of a redirect are no words.

const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh', 'fish']);
const WRAPPERS = new Set(['env', 'sudo', 'command', 'exec', 'nohup', 'time', 'nice', 'xargs']);
const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;
const HEREDOC = /^<<-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1/;
const SUBSTITUTED = '\0';

function basename(word) {
  return word.slice(word.lastIndexOf('/') + 1);
}

// The words of a command past its assignments and its wrappers, such as env, sudo and their options.
export function programWords(words) {
  let at = 0;
  while (at < words.length) {
    const word = words[at];
    if (ASSIGNMENT.test(word)) {
      at += 1;
    } else if (WRAPPERS.has(basename(word))) {
      at += 1;
      while (at < words.length && (words[at].startsWith('-') || ASSIGNMENT.test(words[at]))) {
        at += 1;
      }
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

// The commands a finished command adds: itself, and the script of a shell's -c or an eval's words.
function nested(words) {
  const program = programWords(words);
  const name = basename(program[0] ?? '');
  if (SHELLS.has(name)) {
    const flag = program.findIndex((word, at) => at > 0 && /^-[a-z]*c[a-z]*$/.test(word));
    return flag !== -1 && program[flag + 1] !== undefined ? simpleCommands(program[flag + 1]) : [];
  }
  return name === 'eval' ? simpleCommands(program.slice(1).join(' ')) : [];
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
    commands.push(...simpleCommands(body));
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
        append(text[at]);
        at += 1;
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
        commands.push(...simpleCommands(body));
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
      append(char);
      index += 1;
    }
  }
  endCommand();
  return { commands, end: index };
}

// Every simple command the text runs, each a list of its words, nested ones included.
export function simpleCommands(text) {
  return scan(text, 0, undefined).commands;
}
