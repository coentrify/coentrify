// A base script reached through a linked folder, as a worktree links node_modules, still runs its check.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, test } from 'node:test';

const SCRIPTS = fileURLToPath(new URL('../../tools/scripts', import.meta.url));

let root;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'coentrify-link-'));
  symlinkSync(SCRIPTS, join(root, 'scripts'));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

test('the Attribution Check refuses bad input through a link', () => {
  writeFileSync(join(root, 'message'), 'fix: a\n\nCo-Authored-By: Someone <a@example.com>\n');
  const result = spawnSync(process.execPath, [join(root, 'scripts', 'attribution-check.mjs'), join(root, 'message')], { encoding: 'utf8' });
  assert.equal(result.status, 1);
});

test('the Commit Gate refuses bad input through a link', () => {
  const input = JSON.stringify({ tool_input: { command: 'npm test; git commit -m x' } });
  const result = spawnSync(process.execPath, [join(root, 'scripts', 'commit-gate.mjs')], { input, encoding: 'utf8' });
  assert.equal(result.status, 2);
});
