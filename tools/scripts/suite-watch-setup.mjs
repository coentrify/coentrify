// The Suite Watch's setup file: writes the case each worker is about to run to a file of its own, synchronously,
// before the case's body, so the watch names a case whose worker blocks (Suite Watch).
//
// usage: in a vitest config, setupFiles: ['<package>/src/tools/scripts/suite-watch-setup.mjs']
import { rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach } from 'vitest';

const folder = process.env.COENTRIFY_SUITE_WATCH;
const file = folder === undefined ? undefined : join(folder, `${process.pid}-${process.env.VITEST_POOL_ID ?? 0}`);

// A case's file and its name, with the names of the groups around it.
function caseName(task) {
  const names = [];
  for (let at = task; at !== undefined && at !== at.file; at = at.suite) {
    names.unshift(at.name);
  }
  return `${task.file?.name ?? ''} > ${names.filter(Boolean).join(' > ')}`;
}

if (file !== undefined) {
  beforeEach((context) => {
    writeFileSync(file, caseName(context.task));
  });
  afterEach(() => {
    rmSync(file, { force: true });
  });
}
