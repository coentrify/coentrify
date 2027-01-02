#!/usr/bin/env node
// Run Hooks: runs several Claude Code hooks for one event inside one Node process, reading standard input once and
// stopping on the first non-zero exit (Thin Wrappers In CI And Hooks).
//
// usage: run-hooks.mjs <hook> [<hook> ...]
//
// Each argument names a hook script and any flags of its own, such as `commit-gate.mjs`, `"room.mjs --hook"` or
// `scripts/my-hook.mjs`. A path that exists in the working directory runs from there; a bare script name runs from
// coentrify's own tools/scripts folder. Standard input is read once and shared through hookInput() and
// COENTRIFY_HOOK_INPUT. A refusal (exit 2) or any non-zero exit stops the run at once with that exit code.
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { hookInput } from './as-hook.mjs';
import { Exit } from './exit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const USAGE = 'usage: run-hooks.mjs <hook> [<hook> ...]';
const MISUSED = 2;

const specs = process.argv.slice(2);
if (specs.length === 0) {
  console.error(`run-hooks: ${USAGE}`);
  throw new Exit(MISUSED);
}

const input = hookInput();
process.env.COENTRIFY_HOOK_INPUT = input;

const originalArgv = process.argv;
const originalCwd = process.cwd();

function resolveScript(target) {
  const local = resolve(originalCwd, target);
  if (existsSync(local)) {
    return local;
  }
  const builtin = join(HERE, target);
  if (existsSync(builtin)) {
    return builtin;
  }
  return undefined;
}

for (const spec of specs) {
  const [target, ...hookArgs] = spec.trim().split(/\s+/).filter(Boolean);
  if (!target) {
    continue;
  }
  const script = resolveScript(target);
  if (script === undefined) {
    console.error(`run-hooks: no hook script found for "${target}". Name a script in tools/scripts or a path from the project root.`);
    throw new Exit(MISUSED);
  }
  process.argv = [originalArgv[0], script, ...hookArgs];
  try {
    await import(pathToFileURL(script).href);
  } catch (error) {
    if (error instanceof Exit) {
      if (error.code !== 0) {
        throw error;
      }
    } else {
      throw error;
    }
  } finally {
    process.argv = originalArgv;
    if (process.cwd() !== originalCwd && existsSync(originalCwd)) {
      process.chdir(originalCwd);
    }
  }
}
