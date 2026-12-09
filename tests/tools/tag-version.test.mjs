// The release's tag step refuses while an issue is open, run with a stand-in gh that lists one.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../../scripts/tag-version.mjs', import.meta.url));
let folder;
afterEach(() => rmSync(folder, { recursive: true, force: true }));

test('with an issue open, the tag step refuses, naming the issue and the rule', () => {
  folder = mkdtempSync(join(tmpdir(), 'coentrify-tag-'));
  mkdirSync(join(folder, 'changelog'));
  writeFileSync(join(folder, 'changelog/0.0.1.md'), '# 0.0.1\n\nA round of filings.\n');
  mkdirSync(join(folder, 'bin'));
  writeFileSync(join(folder, 'bin/gh'), '#!/bin/sh\necho "#9 A Lamp Flickers"\n');
  chmodSync(join(folder, 'bin/gh'), 0o755);
  const result = spawnSync(process.execPath, [SCRIPT], { cwd: folder, encoding: 'utf8', env: { ...process.env, PATH: `${join(folder, 'bin')}:${process.env.PATH}` } });
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /1 issue still open.*Calling A Version\)[\s\S]*#9 A Lamp Flickers/);
});
