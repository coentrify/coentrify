// The git commands of a shell command, for the Commit Gate: each with its options, its subcommand and the folder it runs
// in, and what of them a gate has to look behind: hooks they skip, a script file they stand in, another agent's folder.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, resolve, sep } from 'node:path';
import { SHELLS, basename, isUnread, programWords, simpleCommands } from './shell-words.mjs';

const GIT_OPTIONS_WITH_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--super-prefix', '--config-env']);
// The commands that run hooks and can be told to skip them, each with the short options that take a value.
const HOOKED = { commit: 'mFCct', merge: 'mFsX', push: 'o' };
const VALUES = new Set(['--message', '--file', '--author', '--date', '--template', '--reuse-message', '--reedit-message', '--fixup', '--squash', '--cleanup', '--trailer', '--pathspec-from-file', '--push-option', '--strategy', '--strategy-option']);
const ATTACHED = 'uS';
const NO_VERIFY = /^--no-veri(?:f|fy)?$/;
const HOOKS_PATH = 'core.hookspath';
const NO_HUSKY = 'HUSKY=0';
const SETS_FOR_ALL = new Set(['export', 'declare', 'typeset']);
const SCRIPT_LIMIT = 64 * 1024;
const SHELL_SCRIPT = /^#!\s*\S*\/(?:env\s+(?:-S\s+)?)?(?:sh|bash|zsh|dash|ksh|fish)\b/;
const SHELL_OPTIONS_WITH_VALUE = new Set(['-o', '-O', '+o', '+O', '--rcfile', '--init-file']);
const PACKAGES = `${sep}node_modules${sep}`;
const OWN_REPOSITORY = new Set(['init', 'clone']);
const SENDS_NOTHING = new Set(['--delete', '-d', '--dry-run', '-n']);
// The commands that change a worktree's branch, or drop what is uncommitted in it.
const CHANGES_FOLDER = new Set(['switch', 'checkout', 'rebase', 'reset', 'restore', 'clean']);
const CHANGES_NOTHING = new Set(['--continue', '--abort', '--skip', '--quit', '--edit-todo', '--show-current-patch', '-h', '--help', '--dry-run']);
const SHOWN = 5;

export const TAG_LISTING = /^\s*(?:$|\||-l\b|--list\b|-n\d*\b|--(?:sort|contains|no-contains|merged|no-merged|points-at|format|column)\b)/;

const git = (folder, ...args) => {
  const { status, stdout } = spawnSync('git', ['-C', folder, ...args], { encoding: 'utf8' });
  return { isOk: status === 0, text: (stdout ?? '').trimEnd() };
};

// A git command's global options, by key and value, and the words from its subcommand on.
export function gitParts(words) {
  const [program, ...rest] = programWords(words);
  if (program === undefined || basename(program) !== 'git') {
    return undefined;
  }
  const options = [];
  let at = 0;
  while (at < rest.length && rest[at].startsWith('-')) {
    const [name, ...value] = rest[at].split('=');
    if (value.length > 0 && GIT_OPTIONS_WITH_VALUE.has(name)) {
      options.push([name, value.join('=')]);
      at += 1;
    } else if (GIT_OPTIONS_WITH_VALUE.has(rest[at])) {
      options.push([rest[at], rest[at + 1] ?? '']);
      at += 2;
    } else {
      at += 1;
    }
  }
  return { options, command: rest.slice(at) };
}

const gitCommands = (command) => simpleCommands(command).flatMap((words) => gitParts(words) ?? []);

// Whether the command runs a git command nobody can name before it runs, such as git $1.
export const hasUnreadGit = (command) => gitCommands(command).some(({ command: [subcommand] }) => subcommand !== undefined && isUnread(subcommand));

// Whether a commit's, a merge's or a push's own words tell it to skip its hooks, the last word on it deciding.
function saysNoVerify([subcommand, ...args]) {
  const withValue = HOOKED[subcommand];
  let isSkipped = false;
  for (let at = 0; at < args.length && args[at] !== '--'; at += 1) {
    const word = args[at];
    if (NO_VERIFY.test(word)) {
      isSkipped = true;
    } else if (word === '--verify') {
      isSkipped = false;
    } else if (VALUES.has(word)) {
      at += 1;
    } else if (/^-[A-Za-z]/.test(word)) {
      const letters = [...word.slice(1)];
      const end = letters.findIndex((letter) => withValue.includes(letter) || ATTACHED.includes(letter));
      isSkipped ||= subcommand === 'commit' && letters.slice(0, end === -1 ? undefined : end).includes('n');
      at += end === letters.length - 1 && withValue.includes(letters[end]) ? 1 : 0;
    }
  }
  return isSkipped;
}

// Whether the command makes a commit, a merge or a push that skips the repository's hooks.
export function skipsHooks(command) {
  let isHuskyOff = false;
  return simpleCommands(command).some((words) => {
    const program = programWords(words);
    const isOff = words.slice(0, words.length - program.length).includes(NO_HUSKY);
    isHuskyOff ||= (isOff && program.length === 0) || (SETS_FOR_ALL.has(program[0]) && program.includes(NO_HUSKY));
    const parts = gitParts(words);
    if (parts === undefined || !(parts.command[0] in HOOKED)) {
      return false;
    }
    const isElsewhere = parts.options.some(([option, setting]) => (option === '-c' || option === '--config-env') && setting.split('=')[0].toLowerCase() === HOOKS_PATH);
    return isOff || isHuskyOff || isElsewhere || saysNoVerify(parts.command);
  });
}

// The simple commands past their wrappers, each with the folder a cd before it leads to, or none where nobody can tell.
function placed(command, folder) {
  let at = folder;
  return simpleCommands(command).flatMap((all) => {
    const words = programWords(all);
    if (words[0] === 'cd' || words[0] === 'pushd') {
      const to = words.slice(1).find((word) => word === '-' || !word.startsWith('-')) ?? '~';
      const path = to.replace(/^~(?=\/|$)/, homedir());
      const isKnown = !isUnread(path) && to !== '-' && (at !== undefined || isAbsolute(path));
      at = isKnown ? resolve(at ?? '/', path) : undefined;
      return [];
    }
    if (words[0] === 'popd') {
      at = undefined;
    }
    return words.length > 0 ? [{ words, at }] : [];
  });
}

// The script file a command runs, by a shell, by source or by its own path.
function scriptOf([program, ...args]) {
  if (program === 'source' || program === '.') {
    return { file: args[0], isShell: true };
  }
  if (!SHELLS.has(basename(program))) {
    return { file: program.includes('/') ? program : undefined, isShell: false };
  }
  let at = 0;
  while (at < args.length && /^[-+]/.test(args[at])) {
    if (/^-[a-z]*c/.test(args[at])) {
      return {};
    }
    at += SHELL_OPTIONS_WITH_VALUE.has(args[at]) ? 2 : 1;
  }
  return { file: args[at], isShell: true };
}

// Whether git holds the file as it stands, so somebody has read it at its commit.
const isHeld = (path) => git(dirname(path), 'ls-files', '--error-unmatch', '--', path).isOk && git(dirname(path), 'diff', '--quiet', 'HEAD', '--', path).isOk;

function madeIn(text) {
  const runs = gitCommands(text).map((parts) => parts.command);
  if (runs.some(([subcommand]) => OWN_REPOSITORY.has(subcommand))) {
    return undefined;
  }
  return runs.find(([subcommand, ...args]) =>
    subcommand === 'commit' || (subcommand === 'stash' && !['list', 'show'].includes(args[0])) || (subcommand === 'tag' && !TAG_LISTING.test(args.join(' '))) || (subcommand === 'push' && !args.some((arg) => SENDS_NOTHING.has(arg))))?.[0];
}

// The script files the command runs that make a commit, a tag, a push or a stash, each with what it makes: a small file git
// does not hold as it stands, outside the packages, that makes no repository of its own.
export function scriptsThatCommit(command, folder) {
  return placed(command, folder).flatMap(({ words, at }) => {
    const { file, isShell } = scriptOf(words);
    if (file === undefined || at === undefined || isUnread(file)) {
      return [];
    }
    const path = resolve(at, file);
    const found = statSync(path, { throwIfNoEntry: false });
    if (path.includes(PACKAGES) || !found?.isFile() || found.size > SCRIPT_LIMIT) {
      return [];
    }
    const text = readFileSync(path, 'utf8');
    const made = isShell || SHELL_SCRIPT.test(text) ? madeIn(text) : undefined;
    return made === undefined || isHeld(path) ? [] : [{ file, made }];
  });
}

// The root of a folder's worktree, its repository's shared folder, and whether it is a linked one.
function worktreeOf(folder) {
  const [root, own, shared] = existsSync(folder) ? git(folder, 'rev-parse', '--path-format=absolute', '--show-toplevel', '--git-dir', '--git-common-dir').text.split('\n') : [];
  return { root, shared, isLinked: own !== shared };
}

// The folders of others the command would switch or reset while they hold uncommitted work: another worktree of the
// repository than the caller's own. An agent that shares the main session's folder says nowhere which one is its own.
export function foldersOfOthers(command, folder, { agent_id: agent }) {
  const changes = placed(command, folder).flatMap(({ words, at }) => {
    const parts = gitParts(words);
    const [subcommand, ...args] = parts?.command ?? [];
    const isDry = args.some((arg) => CHANGES_NOTHING.has(arg)) || (subcommand === 'clean' && args.some((arg) => /^-[a-z]*n/.test(arg)));
    const to = parts?.options.filter(([option]) => option === '-C').map(([, path]) => path) ?? [];
    return at === undefined || !CHANGES_FOLDER.has(subcommand) || isDry || to.some(isUnread) ? [] : [to.reduce((where, path) => resolve(where, path), at)];
  });
  if (changes.length === 0) {
    return [];
  }
  const own = worktreeOf(agent === undefined ? process.env.CLAUDE_PROJECT_DIR ?? folder : folder);
  if (own.root === undefined || (agent !== undefined && !own.isLinked)) {
    return [];
  }
  const others = new Map(changes.map(worktreeOf).filter(({ root, shared }) => root !== undefined && shared === own.shared && root !== own.root).map(({ root }) => [root, root]));
  return [...others.keys()].flatMap((root) => {
    const files = git(root, 'status', '--porcelain', '-z').text.split('\0').filter((line) => /^.. /.test(line)).map((line) => line.slice(3));
    const shown = files.length > SHOWN ? [...files.slice(0, SHOWN), `${files.length - SHOWN} more`] : files;
    return files.length > 0 ? [{ root, branch: git(root, 'branch', '--show-current').text || 'a detached head', files: shown.join(', ') }] : [];
  });
}
