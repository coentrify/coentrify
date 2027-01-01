#!/usr/bin/env node
// The Trunk Guard: keeps the main checkout on the trunk, whoever or whatever switches it, as two of git's own hooks.
//
// usage: trunk-guard.mjs post-checkout <from> <to> <flag>
//        trunk-guard.mjs pre-rebase <upstream> [branch]
//
// Git's hooks see what a script runs, where a gate on the command line sees the script's name alone. Git has no hook
// before a checkout, so post-checkout takes a switch off the trunk back at once and exits 1, which git hands on as the exit
// code of the checkout, and a script that stops at a failure stops there. An open change rides along both ways. What moved
// HEAD is read off the last line of its own log, since a rebase and a pull pass through a detached commit on their way, and
// those are left alone. A rebase that names another branch would switch to it, so pre-rebase refuses that one before it moves
// anything. One with nothing to do runs no pre-rebase and switches all the same, so it is taken back like a checkout. A
// linked worktree switches as it likes, and a checkout that stands off the trunk already is left alone.
// COENTRIFY_OFF_TRUNK=1 lets one switch through.
import { spawnSync } from 'node:child_process';
import { git, project } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const USAGE = 'usage: trunk-guard.mjs post-checkout <from> <to> <flag>, or trunk-guard.mjs pre-rebase <upstream> [branch]';
const MEANT = 'COENTRIFY_OFF_TRUNK';
const STANDARD = '(Parallel Agents: The Main Checkout)';
const TO_A_BRANCH = '1';
const HEADS = 'refs/heads/';
const MOVED = /^checkout: moving from (\S+) to /;
const NOTHING_TO_REBASE = /^rebase: checkout /;

const isMainCheckout = () => {
  const [own, shared] = git(['rev-parse', '--path-format=absolute', '--git-dir', '--git-common-dir']).trim().split('\n');
  return own === shared;
};

function refuse(...lines) {
  console.error(`trunk guard: ${lines.join('\n')}`);
  throw new Exit(1);
}

function afterCheckout(flag) {
  if (flag !== TO_A_BRANCH || !isMainCheckout()) {
    return;
  }
  const { trunk } = project();
  const head = git(['rev-parse', '--symbolic-full-name', 'HEAD']).trim();
  const how = git(['log', '-1', '-g', '--format=%gs', 'HEAD', '--']);
  const isBranch = head.startsWith(HEADS);
  const leftTrunk = how.match(MOVED)?.[1] === trunk || (isBranch && NOTHING_TO_REBASE.test(how));
  if (head === `${HEADS}${trunk}` || !leftTrunk) {
    return;
  }
  const to = isBranch ? head.slice(HEADS.length) : git(['rev-parse', '--short', 'HEAD']).trim();
  const back = spawnSync('git', ['checkout', '-q', trunk, '--'], { encoding: 'utf8' });
  const way = `Work on it in a worktree of its own, git worktree add ${isBranch ? '' : '--detach '}<folder> ${to}, and let a script open with cd <its folder> || exit 1`;
  refuse(
    back.status === 0
      ? `the main checkout stays on ${trunk}, and is back on it after a switch to ${to}.`
      : `the main checkout stays on ${trunk}, and stands on ${to}, since the way back failed: ${back.stderr.trim()}`,
    `${way}. ${MEANT}=1 before the command lets one switch through ${STANDARD}`,
  );
}

function beforeRebase(branch) {
  const { trunk } = project();
  if (branch !== undefined && branch !== trunk && isMainCheckout()) {
    refuse(`${branch} is rebased in a worktree of its own, since a rebase here switches the main checkout to it. Nothing was moved ${STANDARD}`);
  }
}

const [hook, ...args] = process.argv.slice(2);
if (hook !== 'post-checkout' && hook !== 'pre-rebase') {
  console.error(USAGE);
  throw new Exit(2);
}
if (!process.env[MEANT]) {
  if (hook === 'post-checkout') {
    afterCheckout(args[2]);
  } else {
    beforeRebase(args[1]);
  }
}
