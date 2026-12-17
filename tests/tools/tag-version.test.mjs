// The release's tag step never reads the issues, run with a stand-in gh that lists an open one.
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

// Runs the tag step with a stand-in gh that lists the issues given, in a folder with no git, so it stops before a tag.
function tag(issues) {
  folder = mkdtempSync(join(tmpdir(), 'coentrify-tag-'));
  mkdirSync(join(folder, 'changelog'));
  writeFileSync(join(folder, 'changelog/0.0.1.md'), '# 0.0.1\n\nA round of filings.\n');
  mkdirSync(join(folder, 'bin'));
  writeFileSync(join(folder, 'issues.json'), JSON.stringify(issues));
  writeFileSync(join(folder, 'bin/gh'), `#!/bin/sh\ncat "${join(folder, 'issues.json')}"\n`);
  chmodSync(join(folder, 'bin/gh'), 0o755);
  return spawnSync(process.execPath, [SCRIPT], { cwd: folder, encoding: 'utf8', env: { ...process.env, PATH: `${join(folder, 'bin')}:${process.env.PATH}` } });
}

test('an open issue holds no tag back, since the session holds the rule before the call', () => {
  const result = tag([{ number: 9, title: 'A Lamp Flickers', labels: [] }]);
  assert.doesNotMatch(result.stderr, /still open|issue/);
});
