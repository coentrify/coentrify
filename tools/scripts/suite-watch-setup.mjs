// The Suite Watch's setup file: writes the case each worker is about to run to a file of its own, synchronously,
// before the case's body, so the watch names a case whose worker blocks (Suite Watch). In a browser run it does
// nothing, since node's modules do not load there and a case in a browser cannot block its worker that way.
//
// usage: in a vitest config, setupFiles: ['<package>/src/tools/scripts/suite-watch-setup.mjs']
import { afterEach, beforeEach } from 'vitest';

const inNode = globalThis.process?.versions?.node !== undefined;
const folder = inNode ? process.env.COENTRIFY_SUITE_WATCH : undefined;
const { rmSync, writeFileSync } = folder === undefined ? {} : await import('node:fs');
const { join } = folder === undefined ? {} : await import('node:path');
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
