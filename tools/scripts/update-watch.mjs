#!/usr/bin/env node
// The Update Watch: starts the update once a newer coentrify is out, in a session that runs on, as a Claude Code
// Stop hook in the conductor's session.
//
// usage: update-watch.mjs, with the hook's JSON on standard input
//
// The session check asks npm only at a session's start and after a compaction, so a long session can stay on an old
// version for days. The watch asks npm for the latest coentrify past npm's cache at most once an hour, and keeps the
// answer and its time in the git common dir. With update on automatic, where npm or the installed coentrify is newer
// than the project, it refuses the end of a turn once per version with exit 2, and names the update's first step:
// the raise to that version past the cache, or no raise where the installed coentrify is the version to reach. It
// names a version once, in the session check's own record, so the two never name one version twice. Offline, on
// update review, inside an agent and on a turn a stop hook refused already, it passes silently, and so it does in a
// worktree, unless the session has started a builder, which makes it the conductor in any folder.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { hasStartedBuilder } from './agents.mjs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const PACKAGE = 'coentrify';
const CONFIG = 'coentrify.json';
const INSTALLED_MANIFEST = join('node_modules', PACKAGE, 'package.json');
const COMMANDS = `node_modules/${PACKAGE}/src/commands.md#coentrify-update`;
const ANNOUNCED = 'coentrify-announced';
const LATEST = 'coentrify-latest';
const AUTOMATIC = 'automatic';
const HOUR = 60 * 60 * 1000;
const LOOKUP_TIMEOUT = 8000;
const VERSION = /^\d+\.\d+\.\d+$/;

const parts = (version) => version.split('.').map(Number);

// Whether one version is newer than another, part by part.
export function newer(first, second) {
  const [a, b] = [parts(first), parts(second)];
  for (let index = 0; index < 3; index += 1) {
    if (a[index] !== b[index]) {
      return a[index] > b[index];
    }
  }
  return false;
}

// The raise to a version, past npm's cache, so an older version cached locally never resolves.
export const raise = (version) => `npm install --save-dev ${PACKAGE}@${version} --prefer-online`;

function gitPath(flag) {
  const result = spawnSync('git', ['rev-parse', flag], { encoding: 'utf8' });
  const path = (result.stdout ?? '').trim();
  return result.status === 0 && path !== '' ? (isAbsolute(path) ? path : join(process.cwd(), path)) : null;
}

const readJson = (path) => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return undefined;
  }
};

// The latest version on npm, asked past the cache at most once an hour: the record in the git common dir answers
// within the hour, a failed lookup included, so an offline machine asks once an hour too.
function latest(common, now) {
  const file = join(common, LATEST);
  const record = readJson(file);
  if (record !== undefined && typeof record.at === 'number' && now - record.at < HOUR) {
    return record.version ?? null;
  }
  const result = spawnSync('npm', ['view', PACKAGE, 'version', '--prefer-online'], { encoding: 'utf8', timeout: LOOKUP_TIMEOUT, shell: process.platform === 'win32' });
  const answer = (result.stdout ?? '').trim();
  const version = result.status === 0 && VERSION.test(answer) ? answer : null;
  writeFileSync(file, `${JSON.stringify({ version, at: now })}\n`);
  return version;
}

// What the watch says, if anything: the version to reach and the update's first step, once per version.
export function watch({ project, installed, latest: online, announced }) {
  const target = online !== null && newer(online, installed) ? online : installed;
  if (!newer(target, project) || target === announced) {
    return undefined;
  }
  const first = target === installed ? 'with no raise, since the installed coentrify is the version to reach' : `raise coentrify with ${raise(target)}`;
  return {
    version: target,
    message: `Refused: coentrify ${target} is out, and the project is at ${project}. ${CONFIG} has update on automatic, the director's setting, so the update runs with no other go. Start coentrify update, ${first}, then follow ${COMMANDS}. With builders at work, the conductor hands it to an agent of its own (Update Watch).`,
  };
}

if (isEntryPoint(import.meta.url)) {
  const payload = readJson(0) ?? {};
  const config = readJson(CONFIG);
  const installed = readJson(INSTALLED_MANIFEST)?.version;
  const [own, common] = [gitPath('--git-dir'), gitPath('--git-common-dir')];
  const quiet =
    payload.stop_hook_active === true ||
    payload.agent_id !== undefined ||
    config === undefined ||
    (config.update ?? AUTOMATIC) !== AUTOMATIC ||
    typeof config.version !== 'string' ||
    typeof installed !== 'string' ||
    common === null ||
    (own !== common && !hasStartedBuilder(payload.transcript_path));
  if (!quiet) {
    const announcedFile = join(common, ANNOUNCED);
    const announced = existsSync(announcedFile) ? readFileSync(announcedFile, 'utf8').trim() : undefined;
    const said = watch({ project: config.version, installed, latest: latest(common, Date.now()), announced });
    if (said !== undefined) {
      writeFileSync(announcedFile, `${said.version}\n`);
      console.error(said.message);
      throw new Exit(2);
    }
  }
}
