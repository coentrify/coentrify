// Every script of coentrify ends as its event loop drains, never by process.exit() (A Script Ends As Its Event
// Loop Drains).
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const FOLDERS = ['tools/scripts', 'scripts'];
const CALL = /process\.exit\(/;
const COMMENT = /^\s*\/\//;

test('no script calls process.exit()', () => {
  const found = FOLDERS.flatMap((folder) =>
    readdirSync(join(ROOT, folder), { recursive: true })
      .filter((file) => file.endsWith('.mjs'))
      .flatMap((file) =>
        readFileSync(join(ROOT, folder, file), 'utf8')
          .split('\n')
          .map((line, index) => ({ line, at: `${folder}/${file}:${index + 1}` }))
          .filter(({ line }) => CALL.test(line) && !COMMENT.test(line))
          .map(({ at }) => at),
      ),
  );
  assert.deepEqual(found, [], `Set process.exitCode, or throw new Exit(code) from tools/scripts/exit.mjs, at: ${found.join(', ')}`);
});
