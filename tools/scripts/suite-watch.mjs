#!/usr/bin/env node
// The Suite Watch: a vitest reporter that ends a run in which nothing moves for its idle time, as a hung run, with
// exit code 1, naming the cases still running, and ends every process the run started.
//
// usage: in a vitest config, reporters: ['default', '<package>/src/tools/scripts/suite-watch.mjs'], beside
//        setupFiles: ['<package>/src/tools/scripts/suite-watch-setup.mjs']
//
// - The watch lives in the runner's main process, which stays free as a worker blocks inside a synchronous
//   call, such as a child process waiting on input it never gets, where the runner's own case limit, a timer in
//   that worker, never fires.
// - Every report from the workers resets the watch. The idle time is the run's case limit or hook limit, the
//   longer, and ten seconds, or the seconds COENTRIFY_SUITE_IDLE sets for one run.
// - A blocked worker never reports the start of its case, so the setup file writes the case each worker is about
//   to run to a file of its own, synchronously, before the case's body, in a folder the watch names for the run.
// - At its idle time the watch prints the cases those files hold, ends every process under the run's own, and
//   ends the run with exit code 1 (Gate Commits On Exit Codes).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const FOLDER_VARIABLE = 'COENTRIFY_SUITE_WATCH';
const IDLE_VARIABLE = 'COENTRIFY_SUITE_IDLE';
const MARGIN_MS = 10_000;
const CLOSE_MS = 5_000;
const CACHE = join('node_modules', '.cache', 'coentrify', 'suite-watch');

// Every process under a process, deepest first, read from the system's process list.
function descendants(root) {
  const rows = spawnSync('ps', ['-A', '-o', 'pid=,ppid='], { encoding: 'utf8' }).stdout.trim().split('\n');
  const children = new Map();
  for (const row of rows) {
    const [pid, ppid] = row.trim().split(/\s+/).map(Number);
    children.set(ppid, [...(children.get(ppid) ?? []), pid]);
  }
  const found = [];
  const walk = (pid) => {
    for (const child of children.get(pid) ?? []) {
      walk(child);
      found.push(child);
    }
  };
  walk(root);
  return found;
}

function parentOf(pid) {
  return Number(spawnSync('ps', ['-o', 'ppid=', '-p', String(pid)], { encoding: 'utf8' }).stdout.trim());
}

function end(pids) {
  for (const pid of pids) {
    try {
      process.kill(pid, 'SIGKILL');
    } catch {
      // Gone already.
    }
  }
}

export default class SuiteWatch {
  onInit(ctx) {
    this.ctx = ctx;
    const variable = Number(process.env[IDLE_VARIABLE]);
    const limit = Math.max(ctx.config.testTimeout ?? 5_000, ctx.config.hookTimeout ?? 10_000);
    this.idle = variable > 0 ? variable * 1_000 : limit + MARGIN_MS;
    this.folder = resolve(CACHE, String(process.pid));
    rmSync(this.folder, { recursive: true, force: true });
    mkdirSync(this.folder, { recursive: true });
    process.env[FOLDER_VARIABLE] = this.folder;
    this.arm();
  }

  // Every report from the workers re-arms the watch: a file collected, a case or a hook started or ended, and a
  // line a case prints.
  onTestModuleCollected() {
    this.arm();
  }

  onTestCaseReady() {
    this.arm();
  }

  onTestCaseResult() {
    this.arm();
  }

  onHookStart() {
    this.arm();
  }

  onHookEnd() {
    this.arm();
  }

  onUserConsoleLog() {
    this.arm();
  }

  onTestRunEnd() {
    clearTimeout(this.timer);
    rmSync(this.folder, { recursive: true, force: true });
  }

  arm() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hung(), this.idle);
  }

  hung() {
    const running = existsSync(this.folder)
      ? readdirSync(this.folder).map((file) => readFileSync(join(this.folder, file), 'utf8').trim()).filter(Boolean)
      : [];
    const cases = running.length > 0 ? running.map((name) => `\n- ${name}`).join('') : ' none named';
    console.error(
      `suite watch: nothing moved for ${Math.round(this.idle / 1_000)} s, so the run ends as hung, with exit code 1. ` +
        `The cases running:${cases}\nFind what blocks the case, such as a child process waiting on input (Gate Commits On Exit Codes).`,
    );
    // The processes under the workers end first, which frees a blocked worker, and the runner then ends its own
    // workers. Whatever still stands under the run a moment later ends too.
    const workers = new Set(descendants(process.pid).filter((pid) => parentOf(pid) === process.pid));
    end(descendants(process.pid).filter((pid) => !workers.has(pid)));
    rmSync(this.folder, { recursive: true, force: true });
    process.exitCode = 1;
    setTimeout(() => end(descendants(process.pid)), CLOSE_MS).unref();
    this.ctx.exit(true);
  }
}
