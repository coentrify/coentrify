#!/usr/bin/env node
// The Push Check: keeps the trunk pushed with push on automatic, as a Claude Code Stop hook.
//
// usage: push-check.mjs, with the hook's JSON on standard input
//
// It runs only with push on automatic, read the way coentrify.json sets it: left out, push follows agency,
// review at manual and assisted, automatic at guided, streamer and autonomous. The trunk is the branch trunk names in
// coentrify.json, main when it is left out. In the main checkout, with the trunk checked out, it counts the commits
// the trunk holds that its upstream lacks, and refuses the end of the turn once when there are any, telling the
// agent to push the trunk and any tag it added. A turn that goes on because a stop
// hook refused it is let through, so a failed push never loops. It reads local refs alone, so it costs
// nothing offline. A linked worktree, another branch and a trunk without an upstream pass. It judges the working
// tree of the session's folder, the cwd of the hook's input, since an app can run a worktree session's hook
// from the main checkout, and its own folder where the input names none.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Exit } from './exit.mjs';

const DEFAULT_TRUNK = 'main';
const AUTOMATIC = 'automatic';
const AUTOMATIC_AGENCIES = new Set(['guided', 'streamer', 'autonomous']);

const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
const folder = typeof payload.cwd === 'string' && existsSync(payload.cwd) ? payload.cwd : process.cwd();

function git(...args) {
  const result = spawnSync('git', args, { cwd: folder, encoding: 'utf8' });
  return result.status === 0 ? result.stdout.trim() : undefined;
}

const top = git('rev-parse', '--show-toplevel') ?? folder;
const settings = join(top, 'coentrify.json');
const config = existsSync(settings) ? JSON.parse(readFileSync(settings, 'utf8')) : {};
const push = config.push ?? (AUTOMATIC_AGENCIES.has(config.agency) ? AUTOMATIC : 'review');
const trunk = config.trunk ?? DEFAULT_TRUNK;
if (payload.stop_hook_active === true || push !== AUTOMATIC) {
  throw new Exit(0);
}
const linked = git('rev-parse', '--path-format=absolute', '--git-dir') !== git('rev-parse', '--path-format=absolute', '--git-common-dir');
if (linked || git('rev-parse', '--abbrev-ref', 'HEAD') !== trunk || git('rev-parse', '--abbrev-ref', `${trunk}@{upstream}`) === undefined) {
  throw new Exit(0);
}
const ahead = Number(git('rev-list', '--count', `${trunk}@{upstream}..${trunk}`) ?? 0);
if (ahead > 0) {
  console.error(`${trunk} is ${ahead} commit${ahead === 1 ? '' : 's'} ahead of its upstream, and push is automatic. Push ${trunk} and any tag this turn added, by name: git push origin ${trunk} <tag> (A Turn's Records Land Together)`);
  throw new Exit(2);
}
