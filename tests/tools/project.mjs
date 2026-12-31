// A throwaway project in a git repository, for running a base script the way a pre-commit hook does.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPTS = fileURLToPath(new URL('../../tools/scripts/', import.meta.url));
const UTC = 'UTC';

// Every project of a test file, so one a case left behind goes as the file ends.
const made = [];
process.on('exit', () => made.forEach((project) => project.remove()));

export class Project {
  constructor(settings = {}) {
    this.root = mkdtempSync(join(tmpdir(), 'coentrify-check-'));
    made.push(this);
    this.git('init', '-q', '-b', 'main');
    this.git('config', 'user.email', 'test@example.com');
    this.git('config', 'user.name', 'Test');
    this.write('coentrify.json', JSON.stringify({ folders: { docs: 'docs' }, ...settings }));
  }

  git(...args) {
    const result = spawnSync('git', args, { cwd: this.root, encoding: 'utf8', env: { ...process.env, ...this.moment } });
    if (result.status !== 0) {
      throw new Error(`git ${args.join(' ')}: ${result.stderr}`);
    }
    return result.stdout;
  }

  write(path, content) {
    mkdirSync(dirname(join(this.root, path)), { recursive: true });
    writeFileSync(join(this.root, path), content);
    return this;
  }

  // Writes the files and commits them, as the older state a commit starts from.
  commit(files) {
    for (const [path, content] of Object.entries(files)) {
      this.write(path, content);
    }
    this.git('add', '-A');
    this.git('commit', '-q', '-m', 'older state', '--allow-empty');
    return this;
  }

  // Writes the files and commits them at a moment of local time, read in UTC, for a count of days.
  commitAt(moment, files) {
    return this.during(moment, () => this.commit(files));
  }

  // Does what is given with git's clock at a moment of local time, read in UTC.
  during(moment, act) {
    this.moment = { GIT_AUTHOR_DATE: `${moment}:00`, GIT_COMMITTER_DATE: `${moment}:00`, TZ: UTC };
    act();
    this.moment = undefined;
    return this;
  }

  // Writes the files and stages them, as the commit the check reads.
  stage(files) {
    for (const [path, content] of Object.entries(files)) {
      this.write(path, content);
    }
    this.git('add', '-A');
    return this;
  }

  run(script, ...args) {
    return this.hook(script, '', ...args);
  }

  // Runs the script with the JSON an agent's hook hands it on standard input.
  hook(script, input, ...args) {
    return this.within({}, script, input, ...args);
  }

  // Runs the script from a folder of the project, such as a worktree.
  runIn(folder, script, ...args) {
    const result = spawnSync(process.execPath, [join(SCRIPTS, script), ...args], { cwd: join(this.root, folder), encoding: 'utf8', env: { ...process.env, TZ: UTC } });
    return { status: result.status, output: `${result.stdout}${result.stderr}` };
  }

  // Runs the script under the environment's variables and the given ones, a value of undefined leaving one out.
  within(variables, script, input, ...args) {
    return this.withinIn('.', variables, script, input, ...args);
  }

  // Runs the script from a folder of the project, such as a worktree, under the given variables, with its input.
  // A run past the project's limit, in milliseconds, is cut off with a status of null.
  withinIn(folder, variables, script, input, ...args) {
    const env = { ...process.env, TZ: UTC, ...variables };
    for (const [name, value] of Object.entries(env)) {
      if (value === undefined) {
        delete env[name];
      }
    }
    const result = spawnSync(process.execPath, [join(SCRIPTS, script), ...args], { cwd: join(this.root, folder), input, encoding: 'utf8', env, timeout: this.limit });
    return { status: result.status, output: `${result.stdout}${result.stderr}` };
  }

  // Writes a commit message to a file, the way git hands it to the commit-msg hook, and runs the script on it.
  message(script, text) {
    this.write('.git/COMMIT_EDITMSG', text);
    return this.run(script, '.git/COMMIT_EDITMSG');
  }

  remove() {
    rmSync(this.root, { recursive: true, force: true });
  }
}
