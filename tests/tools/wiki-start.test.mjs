// The cases of the Wiki Start spec, run against the base script.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { connect, createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { afterEach, test } from 'node:test';
import { networkAddress, republish, routeText } from '../../tools/scripts/wiki-start.mjs';
import { Project } from './project.mjs';

const LOCAL = { CLAUDE_CODE_REMOTE: undefined };
const STARTS = 'starts';
const PID = 'node_modules/.cache/coentrify/wiki-keeper.pid';
// A stand-in dev server: listens on its --port and records its process id at each start.
const SERVER = `import { appendFileSync } from 'node:fs';
import { createServer } from 'node:http';
const port = Number(process.argv[process.argv.indexOf('--port') + 1]);
appendFileSync('${STARTS}', process.pid + '\\n');
createServer((request, response) => response.end('wiki')).listen(port, '127.0.0.1');
`;

let project;
let server;
let home;
let environment = LOCAL;
afterEach(() => {
  if (project) {
    project.within(environment, 'wiki-start.mjs', '', '--stop');
    project.remove();
  }
  server?.close();
  if (home) {
    rmSync(home, { recursive: true, force: true });
  }
  project = undefined;
  server = undefined;
  home = undefined;
  environment = LOCAL;
});

// A project with a wiki whose start script runs the stand-in dev server on the port given.
function wiki(port, settings = {}, script = `node server.mjs --port ${port}`) {
  project = new Project(settings).commit({
    'docs/.vitepress/config.mjs': 'export default {};\n',
    'package.json': JSON.stringify({ scripts: { 'start:wiki': script } }),
    'server.mjs': SERVER,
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

function answers(port) {
  return new Promise((done) => {
    const socket = connect({ host: '127.0.0.1', port });
    socket.once('connect', () => {
      socket.destroy();
      done(true);
    });
    socket.once('error', () => done(false));
  });
}

// Waits for a condition to hold, up to a deadline.
async function until(condition, deadline = Date.now() + 15_000) {
  while (!(await condition()) && Date.now() < deadline) {
    await new Promise((done) => setTimeout(done, 200));
  }
  return condition();
}

function starts(root = project.root) {
  return existsSync(join(root, STARTS)) ? readFileSync(join(root, STARTS), 'utf8').trim().split('\n') : [];
}

test('a session starts the keeper, which brings up the dev server, and the stop script ends both', async () => {
  const port = await freePort();
  const result = wiki(port).within(LOCAL, 'wiki-start.mjs', '');
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, new RegExp(`wiki: at http://localhost:${port}, kept up by its keeper, its output in node_modules/.cache/coentrify/wiki.log`));
  assert.ok(await until(() => answers(port)), 'the dev server never answered');
  const stopped = project.within(LOCAL, 'wiki-start.mjs', '', '--stop');
  assert.match(stopped.output, /the keeper \d+ and its parts are stopped/);
  assert.ok(await until(async () => !(await answers(port))), 'the dev server outlived its keeper');
  assert.ok(await until(() => !existsSync(join(project.root, PID))), 'the pid file outlived its keeper');
});

test('a dev server that stops answers again within seconds', async () => {
  const port = await freePort();
  wiki(port).within(LOCAL, 'wiki-start.mjs', '');
  assert.ok(await until(() => answers(port)));
  process.kill(Number(starts()[0]), 'SIGKILL');
  assert.ok(await until(() => starts().length === 2 && answers(port)), 'the dev server was never started again');
});

test('a second session starts no second keeper', async () => {
  const port = await freePort();
  wiki(port).within(LOCAL, 'wiki-start.mjs', '');
  assert.ok(await until(() => answers(port)));
  const keeper = readFileSync(join(project.root, PID), 'utf8');
  const again = project.within(LOCAL, 'wiki-start.mjs', '');
  assert.equal(again.status, 0, again.output);
  assert.equal(readFileSync(join(project.root, PID), 'utf8'), keeper);
  await new Promise((done) => setTimeout(done, 2_500));
  assert.equal(starts().length, 1);
});

test('a keeper where something answers on the port starts no dev server', async () => {
  server = createServer();
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const { port } = server.address();
  const result = wiki(port).within(LOCAL, 'wiki-start.mjs', '');
  assert.equal(result.status, 0, result.output);
  await new Promise((done) => setTimeout(done, 2_500));
  assert.equal(starts().length, 0);
});

test('a cloud session starts nothing and says nothing', async () => {
  const port = await freePort();
  environment = { CLAUDE_CODE_REMOTE: 'true' };
  const result = wiki(port).within(environment, 'wiki-start.mjs', '');
  assert.equal(result.status, 0);
  assert.equal(result.output, '');
  await new Promise((done) => setTimeout(done, 1_000));
  assert.equal(existsSync(join(project.root, PID)), false);
  assert.equal(await answers(port), false);
});

test('a worktree session keeps the wiki from the main checkout', async () => {
  const port = await freePort();
  wiki(port);
  const tree = join(project.root, '.claude', 'worktrees', 'builder-1');
  project.git('worktree', 'add', '-q', tree);
  const worktree = Object.assign(Object.create(Project.prototype), { root: tree });
  const output = worktree.within(LOCAL, 'wiki-start.mjs', '');
  assert.equal(output.status, 0, output.output);
  assert.ok(await until(() => answers(port)), 'the main checkout never started the wiki');
  assert.ok(existsSync(join(project.root, PID)));
  assert.equal(existsSync(join(tree, STARTS)), false);
});

test('the port comes from the wiki config when the start script names none', async () => {
  const port = await freePort();
  wiki(port, {}, 'node server.mjs --port-from-config');
  project.commit({ 'docs/.vitepress/config.mjs': `export default { vite: { server: { port: ${port} } } };\n` });
  const result = project.within(LOCAL, 'wiki-start.mjs', '');
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, new RegExp(`at http://localhost:${port}, kept up`));
});

test('a project with no wiki passes silently, and one with no start script or port is named with the fix', () => {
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

const address = networkAddress();

// Stand-ins for the mDNS publisher and Caddy, which record their calls, the publisher running until stopped.
function tools(withCaddy = true) {
  home = mkdtempSync(join(tmpdir(), 'coentrify-home-'));
  const bin = join(home, 'bin');
  mkdirSync(bin);
  const calls = join(home, 'calls');
  writeFileSync(join(bin, 'avahi-publish'), `#!/bin/sh\n[ "$1" = --version ] && exit 0\necho "avahi-publish $*" >> "${calls}"\nexec sleep 300\n`);
  if (withCaddy) {
    // Like caddy start, the stand-in leaves a process behind holding the output it was handed.
    writeFileSync(join(bin, 'caddy'), `#!/bin/sh\necho "caddy $*" >> "${calls}"\n/bin/sleep 20 &\n`);
  }
  for (const tool of withCaddy ? ['avahi-publish', 'caddy'] : ['avahi-publish']) {
    chmodSync(join(bin, tool), 0o755);
  }
  // The hook reads git and ps, and nothing else from the machine, so Caddy is found only where the case puts it.
  for (const tool of ['git', 'ps']) {
    symlinkSync(execFileSync('sh', ['-c', `command -v ${tool}`], { encoding: 'utf8' }).trim(), join(bin, tool));
  }
  environment = { ...LOCAL, HOME: home, PATH: [bin, dirname(process.execPath)].join(delimiter) };
  return calls;
}

test('with wikiDomain, the keeper publishes the name and routes it by Caddy, and the hook names both addresses', { skip: process.platform !== 'linux' || address === undefined }, async () => {
  const calls = tools();
  const port = await freePort();
  const result = wiki(port, { wikiDomain: 'lamp' }, `node server.mjs --port ${port} --host`).within(environment, 'wiki-start.mjs', '');
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, new RegExp(`wiki: at http://lamp\\.local, and at http://${address.replaceAll('.', '\\.')}:${port} for a device that does not resolve \\.local`));
  assert.ok(await until(() => existsSync(calls) && /avahi-publish/.test(readFileSync(calls, 'utf8')) && /caddy start/.test(readFileSync(calls, 'utf8'))), 'the keeper never published or routed');
  const called = readFileSync(calls, 'utf8');
  assert.match(called, new RegExp(`avahi-publish -a -R lamp\\.local ${address.replaceAll('.', '\\.')}`));
  assert.match(called, /caddy start --config .*Caddyfile --adapter caddyfile/);
  assert.equal(readFileSync(join(home, '.config/coentrify/caddy/sites/lamp.local.caddy'), 'utf8'), routeText('lamp.local', port));
  assert.equal(readFileSync(join(home, '.config/coentrify/caddy/Caddyfile'), 'utf8'), 'import sites/*.caddy\n');
});

test('with wikiDomain and no Caddy, the fix is named and the network address stands in', { skip: process.platform !== 'linux' || address === undefined }, async () => {
  tools(false);
  const port = await freePort();
  const result = wiki(port, { wikiDomain: 'lamp' }, `node server.mjs --port ${port} --host`).within(environment, 'wiki-start.mjs', '');
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /lamp\.local has no route, since Caddy is not installed\. Install Caddy/);
  assert.match(result.output, new RegExp(`wiki: at http://${address.replaceAll('.', '\\.')}:${port} on the network`));
});

test('a dev server on the loopback alone gets no network address, and the hook names --host as the fix', { skip: process.platform !== 'linux' || address === undefined }, async () => {
  tools();
  const port = await freePort();
  const result = wiki(port, { wikiDomain: 'lamp' }).within(environment, 'wiki-start.mjs', '');
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /wiki: at http:\/\/lamp\.local\n/);
  assert.doesNotMatch(result.output, new RegExp(`${address.replaceAll('.', '\\.')}:${port}`));
  assert.match(result.output, /listens on this machine alone.*Give start:wiki its --host/);
});

test('the route rewrites the Host to localhost and the port, since a dev server that checks its hosts refuses the name', () => {
  assert.match(routeText('lamp.local', 41737), /\treverse_proxy localhost:41737 \{\n\t\theader_up Host localhost:41737\n\t\}\n/);
});

test('the name takes the address of a network port, never a tunnel or a self-assigned one', () => {
  const entry = (address, internal = false) => ({ address, family: 'IPv4', internal });
  const interfaces = { lo: [entry('127.0.0.1', true)], utun3: [entry('10.8.0.2')], en0: [{ address: 'fe80::1', family: 'IPv6', internal: false }, entry('192.168.1.5')] };
  assert.equal(networkAddress(interfaces), '192.168.1.5');
  assert.equal(networkAddress({ eth0: [entry('169.254.10.3')], tun0: [entry('10.8.0.2')] }), undefined);
  assert.equal(networkAddress({ wlp2s0: [entry('192.168.1.9')] }), '192.168.1.9');
});

test('the route answers the starting page with status 503 while the dev server is down', () => {
  const text = routeText('lamp.local', 41737);
  assert.match(text, /^http:\/\/lamp\.local \{\n\treverse_proxy localhost:41737 \{[\s\S]*\n\thandle_errors \{/);
  assert.match(text, /respond `<!doctype html><meta http-equiv="refresh" content="2"><title>The wiki is starting<\/title>.*` 503/);
});

test('the name is published again where none is published or the address changed', () => {
  assert.equal(republish(undefined, '192.168.1.5'), true);
  assert.equal(republish('192.168.1.5', '192.168.1.5'), false);
  assert.equal(republish('192.168.1.5', '192.168.1.9'), true);
  assert.equal(republish('192.168.1.5', undefined), false);
});
