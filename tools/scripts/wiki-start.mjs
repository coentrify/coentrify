#!/usr/bin/env node
// The Wiki Start hook: brings up the project's wiki at the start of a session, wherever nothing answers on its
// port, as a Claude Code SessionStart hook on startup.
//
// usage: wiki-start.mjs
//
// - A cloud session starts nothing, since its wiki is never reachable from the director's devices.
// - The wiki runs from the main checkout, a worktree's session included, by the project's start:wiki script,
//   detached with its output in a log file, so it outlives the session.
// - The port is the --port of start:wiki, or else the one the wiki's config names.
// - Where something answers on the port, nothing starts, and the hook names the wiki's address.
// - With wikiDomain in coentrify.json, the wiki is also served at http://<wikiDomain>.local on the network: the
//   name is announced over mDNS, dns-sd on macOS and avahi-publish on Linux, and the machine's Caddy reverse
//   proxy on port 80 routes it to the port. A step already in place is skipped. The hook names the address
//   with the machine's network IP and the port as well, for a device that does not resolve .local.
// - The hook never fails a session: a missing piece is named with its fix, and the hook exits 0.
import { spawn, spawnSync } from 'node:child_process';
import { lookup } from 'node:dns/promises';
import { existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { connect } from 'node:net';
import { homedir, networkInterfaces, platform } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const SCRIPT = 'start:wiki';
const CONFIG_FOLDER = '.vitepress';
const PORT_FLAG = /--port[= ](\d+)/;
const LOCAL = '127.0.0.1';
const WAIT_MS = 500;
const LOG = join('node_modules', '.cache', 'coentrify', 'wiki.log');
const CADDY_HOME = join('.config', 'coentrify', 'caddy');
const CADDY_ADMIN = 2019;
const FIX = '(VitePress Wiki)';

function say(line) {
  console.log(`wiki: ${line}`);
}

// Whether anything answers on a local port, within a short wait.
function answers(port) {
  return new Promise((done) => {
    const socket = connect({ host: LOCAL, port });
    const end = (result) => {
      socket.destroy();
      done(result);
    };
    socket.setTimeout(WAIT_MS, () => end(false));
    socket.once('connect', () => end(true));
    socket.once('error', () => end(false));
  });
}

// The root of the main checkout, which a worktree shares its git folder with.
function mainCheckout() {
  const result = spawnSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' });
  return result.status === 0 ? dirname(result.stdout.trim()) : process.cwd();
}

// The wiki's port: the --port of its start script, or else the port its config names.
async function wikiPort(root, wiki, script) {
  const flag = script.match(PORT_FLAG);
  if (flag) {
    return Number(flag[1]);
  }
  try {
    const require = createRequire(import.meta.url);
    const vitepress = await import(require.resolve('vitepress', { paths: [root, import.meta.dirname] }));
    const config = await vitepress.resolveConfig(resolve(root, wiki), 'serve', 'development');
    return config.vite?.server?.port;
  } catch {
    return undefined;
  }
}

// The machine's first address on the network.
function networkAddress() {
  return Object.values(networkInterfaces())
    .flat()
    .find((entry) => entry && entry.family === 'IPv4' && !entry.internal)?.address;
}

function detached(command, args, options = {}) {
  const child = spawn(command, args, { detached: true, stdio: 'ignore', ...options });
  child.on('error', () => {});
  child.unref();
}

function installed(command, probe) {
  return spawnSync(command, probe, { stdio: 'ignore' }).error === undefined;
}

// Announces the name over mDNS, unless it resolves already.
async function announce(host, address) {
  try {
    await lookup(host);
    return;
  } catch {
    // Not announced yet.
  }
  if (platform() === 'darwin') {
    detached('dns-sd', ['-P', host.replace(/\.local$/, ''), '_http._tcp', 'local', '80', host, address]);
  } else if (platform() === 'linux' && installed('avahi-publish', ['--version'])) {
    detached('avahi-publish', ['-a', '-R', host, address]);
  } else {
    say(`${host} is not announced, since this system has no mDNS publisher: dns-sd on macOS or avahi-publish on Linux ${FIX}`);
  }
}

// Routes the name to the port in the machine's Caddy, which serves every project's wiki on port 80.
async function route(host, port) {
  if (!installed('caddy', ['version'])) {
    say(`${host} has no route, since Caddy is not installed. Install Caddy to serve the wiki on port 80 ${FIX}`);
    return false;
  }
  const folder = join(homedir(), CADDY_HOME);
  const caddyfile = join(folder, 'Caddyfile');
  const site = join(folder, 'sites', `${host}.caddy`);
  const text = `http://${host} {\n\treverse_proxy localhost:${port}\n}\n`;
  mkdirSync(dirname(site), { recursive: true });
  if (!existsSync(caddyfile)) {
    writeFileSync(caddyfile, 'import sites/*.caddy\n');
  }
  const running = await answers(CADDY_ADMIN);
  if (running && existsSync(site) && readFileSync(site, 'utf8') === text) {
    return true;
  }
  writeFileSync(site, text);
  const result = spawnSync('caddy', [running ? 'reload' : 'start', '--config', caddyfile, '--adapter', 'caddyfile'], { encoding: 'utf8' });
  if (result.status !== 0) {
    say(`Caddy did not take the route for ${host}: ${(result.stderr || result.stdout).trim().split('\n').at(-1)} ${FIX}`);
    return false;
  }
  return true;
}

async function main() {
  if (process.env.CLAUDE_CODE_REMOTE === 'true') {
    return;
  }
  const root = mainCheckout();
  const settings = existsSync(join(root, 'coentrify.json')) ? JSON.parse(readFileSync(join(root, 'coentrify.json'), 'utf8')) : {};
  const docs = settings.folders?.docs ?? 'docs';
  const wiki = [docs, '.'].find((folder) => existsSync(join(root, folder, CONFIG_FOLDER)));
  if (wiki === undefined) {
    return;
  }
  const manifest = existsSync(join(root, 'package.json')) ? JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) : {};
  const script = manifest.scripts?.[SCRIPT];
  if (script === undefined) {
    say(`package.json has no ${SCRIPT} script to start the wiki. Add one with its port ${FIX}`);
    return;
  }
  const port = await wikiPort(root, wiki, script);
  if (port === undefined) {
    say(`the wiki names no port. Give ${SCRIPT} its --port ${FIX}`);
    return;
  }
  const local = `http://localhost:${port}`;
  if (await answers(port)) {
    say(`answers at ${local}`);
  } else {
    mkdirSync(dirname(join(root, LOG)), { recursive: true });
    const log = openSync(join(root, LOG), 'a');
    detached('npm', ['run', SCRIPT], { cwd: root, stdio: ['ignore', log, log] });
    say(`started at ${local}, its output in ${LOG}`);
  }
  if (settings.wikiDomain === undefined) {
    return;
  }
  const host = `${settings.wikiDomain}.local`;
  const address = networkAddress();
  if (address === undefined) {
    say(`${host} needs a network, and this machine has no address on one`);
    return;
  }
  await announce(host, address);
  if (await route(host, port)) {
    say(`at http://${host}, and at http://${address}:${port} for a device that does not resolve .local`);
  } else {
    say(`at http://${address}:${port} on the network`);
  }
}

await main();
