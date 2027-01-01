#!/usr/bin/env node
// The Suite Watch: a vitest reporter that ends a run in which nothing moves for its idle time, as a hung run, and one
// whose cases print past the limit on its output, with exit code 1, naming the cases, and ends every process the run started.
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
// - A case that prints in a loop is never idle, and the runner keeps all it prints in memory. Past 8 MB of output, or the
//   megabytes COENTRIFY_SUITE_OUTPUT sets for one run, the watch names the case that printed most and the lines repeated most.
// - At its idle time the watch prints the cases those files hold, ends every process under the run's own, and
//   ends the run with exit code 1 (Gate Commits On Exit Codes).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const FOLDER_VARIABLE = 'COENTRIFY_SUITE_WATCH';
const IDLE_VARIABLE = 'COENTRIFY_SUITE_IDLE';
const OUTPUT_VARIABLE = 'COENTRIFY_SUITE_OUTPUT';
const MB = 1024 ** 2;
const OUTPUT_MB = 8;
const LINES_KEPT = 1_000;
const LINE_SHOWN = 200;
const REPEATS_SHOWN = 3;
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

// A case's file and its name, with the names of the groups around it.
function caseName(task) {
  const names = [];
  for (let at = task; at !== undefined && at !== at.file; at = at.suite) {
    names.unshift(at.name);
  }
  return [task.file?.name, ...names].filter(Boolean).join(' > ');
}

const most = (counts) => [...counts].sort(([, one], [, other]) => other - one);
const add = (counts, key, by) => counts.set(key, (counts.get(key) ?? 0) + by);

export default class SuiteWatch {
  onInit(ctx) {
    this.ctx = ctx;
    const variable = Number(process.env[IDLE_VARIABLE]);
    const limit = Math.max(ctx.config.testTimeout ?? 5_000, ctx.config.hookTimeout ?? 10_000);
    this.idle = variable > 0 ? variable * 1_000 : limit + MARGIN_MS;
    this.outputMb = Number(process.env[OUTPUT_VARIABLE]) || OUTPUT_MB;
    this.printed = 0;
    this.byCase = new Map();
    this.byLine = new Map();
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

  onUserConsoleLog({ content = '', taskId } = {}) {
    this.arm();
    const size = Buffer.byteLength(content);
    this.printed += size;
    add(this.byCase, taskId, size);
    for (const line of content.split('\n').filter((text) => text.trim() !== '')) {
      const shown = line.slice(0, LINE_SHOWN);
      if (this.byLine.has(shown) || this.byLine.size < LINES_KEPT) {
        add(this.byLine, shown, 1);
      }
    }
    if (this.printed > this.outputMb * MB && !this.isEnding) {
      this.flooded();
    }
  }

  onTestRunEnd() {
    clearTimeout(this.timer);
    rmSync(this.folder, { recursive: true, force: true });
  }

  arm() {
    clearTimeout(this.timer);
    if (!this.isEnding) {
      this.timer = setTimeout(() => this.hung(), this.idle);
    }
  }

  flooded() {
    const [[id]] = most(this.byCase);
    const task = this.ctx.state?.idMap?.get(id);
    const repeated = most(this.byLine).slice(0, REPEATS_SHOWN).map(([line, count]) => `\n- ${count} times: ${line}`).join('');
    console.error(
      `suite watch: the cases printed more than ${this.outputMb} MB, so the run ends, with exit code 1. The most came from ` +
        `${task ? caseName(task) : 'no case the runner names'}, and the lines repeated most are:${repeated}\n` +
        'Find the loop that prints them (Gate Commits On Exit Codes).',
    );
    this.endRun();
    // A worker asked to close prints on meanwhile, so it ends at once.
    end(descendants(process.pid));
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
    this.endRun();
  }

  endRun() {
    this.isEnding = true;
    clearTimeout(this.timer);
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
