// The session check prints the name to set when the project adopts Name The Session After Its Project.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, test } from 'node:test';

const BIN = fileURLToPath(new URL('../../npm/bin/coentrify.js', import.meta.url));
const ADOPTED = { modules: { behavior: { 'name-the-session-after-its-project': 'tracked' } } };

let root;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'coentrify-session-'));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

function check(config, at) {
  writeFileSync(join(root, 'coentrify.json'), JSON.stringify(config));
  const result = spawnSync(process.execPath, [BIN, 'check', '--at', at], { cwd: root, encoding: 'utf8', env: { ...process.env, TZ: 'UTC' } });
  assert.equal(result.status, 0);
  return result.stdout.trim().split('\n').at(-1);
}

test('the last line names the session with the month in three lower-case letters', () => {
  assert.match(check(ADOPTED, '2026-12-07T13:00'), /^Name this session: <project> - dec 7, /);
});

test('the day turns at 04:00, so 03:59 names the day before', () => {
  assert.match(check(ADOPTED, '2026-12-07T03:59'), /^Name this session: <project> - dec 6, /);
  assert.match(check(ADOPTED, '2026-12-07T04:00'), /^Name this session: <project> - dec 7, /);
});

test('a project without the standard gets no name line', () => {
  assert.doesNotMatch(check({ modules: { behavior: {} } }, '2026-12-07T13:00'), /Name this session/);
});
