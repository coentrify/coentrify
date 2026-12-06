// The cases of the Wiki Start spec, run against the base script.
import assert from 'node:assert/strict';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { networkInterfaces, tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
let server;
let home;
afterEach(() => {
  project?.remove();
  server?.close();
  if (home) {
    rmSync(home, { recursive: true, force: true });
  }
  project = undefined;
  server = undefined;
  home = undefined;
});

const LOCAL = { CLAUDE_CODE_REMOTE: undefined };
const STARTED = 'started';

// A project with a wiki whose start script leaves a mark where it starts, on the port given.
function wiki(port, settings = {}, script = `node -e "require('fs').writeFileSync('${STARTED}','')" -- --port ${port}`) {
  project = new Project(settings).commit({
    'docs/.vitepress/config.mjs': 'export default {};\n',
    'package.json': JSON.stringify({ scripts: { 'start:wiki': script } }),
  });
  return project;
}

// A port with nothing on it, taken from the system and let go.
async function freePort() {
  const probe = createServer();
  await new Promise((done) => probe.listen(0, '127.0.0.1', done));
  const { port } = probe.address();
  await new Promise((done) => probe.close(done));
  return port;
}

// Waits for a file to appear, up to a deadline.
async function appears(path, deadline = Date.now() + 10_000) {
  while (!existsSync(path) && Date.now() < deadline) {
    await new Promise((done) => setTimeout(done, 100));
  }
  return existsSync(path);
}

test('a session with nothing on the port starts the wiki from its start script, detached, and names its address', async () => {
  const port = await freePort();
  const result = wiki(port).within(LOCAL, 'wiki-start.mjs', '');
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, new RegExp(`wiki: started at http://localhost:${port}, its output in node_modules/.cache/coentrify/wiki.log`));
  assert.ok(await appears(join(project.root, STARTED)), 'the start script never ran');
});

test('a session where something answers on the port starts nothing, and names the address', async () => {
  server = createServer();
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const { port } = server.address();
  const result = wiki(port).within(LOCAL, 'wiki-start.mjs', '');
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, new RegExp(`wiki: answers at http://localhost:${port}`));
  await new Promise((done) => setTimeout(done, 500));
  assert.equal(existsSync(join(project.root, STARTED)), false);
});

test('a cloud session starts nothing and says nothing', async () => {
  const port = await freePort();
  const result = wiki(port).within({ CLAUDE_CODE_REMOTE: 'true' }, 'wiki-start.mjs', '');
  assert.equal(result.status, 0);
  assert.equal(result.output, '');
  await new Promise((done) => setTimeout(done, 500));
  assert.equal(existsSync(join(project.root, STARTED)), false);
});

test('a worktree session starts the wiki from the main checkout', async () => {
  const port = await freePort();
  wiki(port);
  const tree = join(project.root, '.claude', 'worktrees', 'builder-1');
  project.git('worktree', 'add', '-q', tree);
  const worktree = Object.assign(Object.create(Project.prototype), { root: tree });
  const output = worktree.within(LOCAL, 'wiki-start.mjs', '');
  assert.equal(output.status, 0, output.output);
  assert.ok(await appears(join(project.root, STARTED)), 'the main checkout never started the wiki');
  assert.equal(existsSync(join(tree, STARTED)), false);
});

test('the port comes from the wiki config when the start script names none', async () => {
  const port = await freePort();
  wiki(port, {}, `node -e "require('fs').writeFileSync('${STARTED}','')"`);
  project.commit({ 'docs/.vitepress/config.mjs': `export default { vite: { server: { port: ${port} } } };\n` });
  const result = project.within(LOCAL, 'wiki-start.mjs', '');
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, new RegExp(`started at http://localhost:${port}`));
});

test('a project with no wiki passes silently, and one with no start script or port is named with the fix', async () => {
  project = new Project();
  assert.deepEqual(project.within(LOCAL, 'wiki-start.mjs', ''), { status: 0, output: '' });
  project.remove();
  project = new Project().commit({ 'docs/.vitepress/config.mjs': 'export default {};\n', 'package.json': '{}' });
  const missing = project.within(LOCAL, 'wiki-start.mjs', '');
  assert.equal(missing.status, 0);
  assert.match(missing.output, /no start:wiki script to start the wiki\. Add one with its port \(VitePress Wiki\)/);
  project.commit({ 'package.json': JSON.stringify({ scripts: { 'start:wiki': 'vitepress dev docs' } }) });
  const portless = project.within(LOCAL, 'wiki-start.mjs', '');
  assert.equal(portless.status, 0);
  assert.match(portless.output, /the wiki names no port\. Give start:wiki its --port \(VitePress Wiki\)/);
});

test('with wikiDomain, the name is announced over mDNS and routed by Caddy, and the network address named', { skip: process.platform !== 'linux' }, async () => {
  const address = Object.values(networkInterfaces()).flat().find((entry) => entry && entry.family === 'IPv4' && !entry.internal)?.address;
  const port = await freePort();
  home = mkdtempSync(join(tmpdir(), 'coentrify-home-'));
  const bin = join(home, 'bin');
  const calls = join(home, 'calls');
  mkdirSync(bin);
  for (const tool of ['avahi-publish', 'caddy']) {
    writeFileSync(join(bin, tool), `#!/bin/sh\necho "${tool} $*" >> "${calls}"\n`);
    chmodSync(join(bin, tool), 0o755);
  }
  const result = wiki(port, { wikiDomain: 'lamp' }).within(
    { ...LOCAL, HOME: home, PATH: `${bin}${delimiter}${process.env.PATH}` },
    'wiki-start.mjs',
    '',
  );
  assert.equal(result.status, 0, result.output);
  if (address === undefined) {
    assert.match(result.output, /lamp\.local needs a network/);
    return;
  }
  const called = readFileSync(calls, 'utf8');
  assert.match(called, new RegExp(`avahi-publish -a -R lamp\\.local ${address.replaceAll('.', '\\.')}`));
  assert.match(called, /caddy start --config .*Caddyfile --adapter caddyfile/);
  assert.equal(readFileSync(join(home, '.config/coentrify/caddy/sites/lamp.local.caddy'), 'utf8'), `http://lamp.local {\n\treverse_proxy localhost:${port}\n}\n`);
  assert.equal(readFileSync(join(home, '.config/coentrify/caddy/Caddyfile'), 'utf8'), 'import sites/*.caddy\n');
  assert.match(result.output, new RegExp(`wiki: at http://lamp\\.local, and at http://${address.replaceAll('.', '\\.')}:${port} for a device that does not resolve \\.local`));
});

test('with wikiDomain and no Caddy, the fix is named and the network address stands in', { skip: process.platform !== 'linux' }, async () => {
  const address = Object.values(networkInterfaces()).flat().find((entry) => entry && entry.family === 'IPv4' && !entry.internal)?.address;
  const port = await freePort();
  home = mkdtempSync(join(tmpdir(), 'coentrify-home-'));
  const bin = join(home, 'bin');
  mkdirSync(bin);
  writeFileSync(join(bin, 'avahi-publish'), '#!/bin/sh\n');
  chmodSync(join(bin, 'avahi-publish'), 0o755);
  const node = process.execPath.replace(/\/node$/, '');
  const result = wiki(port, { wikiDomain: 'lamp' }).within(
    { ...LOCAL, HOME: home, PATH: [bin, node, '/usr/bin', '/bin'].join(delimiter) },
    'wiki-start.mjs',
    '',
  );
  assert.equal(result.status, 0, result.output);
  if (address === undefined) {
    return;
  }
  assert.match(result.output, /lamp\.local has no route, since Caddy is not installed\. Install Caddy/);
  assert.match(result.output, new RegExp(`wiki: at http://${address.replaceAll('.', '\\.')}:${port} on the network`));
});
