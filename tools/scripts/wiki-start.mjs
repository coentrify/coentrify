#!/usr/bin/env node
// The Wiki Start hook: keeps the project's wiki up, as a Claude Code SessionStart hook on startup, by a keeper
// that runs detached from the main checkout between session starts.
//
// usage: wiki-start.mjs          the hook: starts the keeper where none runs, and names the wiki's addresses
//        wiki-start.mjs --keep   the keeper, which the hook starts
//        wiki-start.mjs --stop   ends the keeper and every part it started, as the project's stop:wiki script
//
// - A cloud session starts nothing, since its wiki is never reachable from the director's devices.
// - The keeper runs once per project, from the main checkout, a worktree's session included, its id in a pid file
//   under node_modules/.cache/coentrify, its output and its parts' in the log beside it.
// - Every two seconds the keeper brings up each part wherever nothing answers in its place: the dev server, by
//   the project's start:wiki script, on the port of its --port or of the wiki's config, and, with wikiDomain in
//   coentrify.json, the route on port 80 in the machine's Caddy and the name over mDNS, dns-sd on macOS and
//   avahi-publish on Linux. A part that stops soon after its start waits longer before the next, from a second
//   up to half a minute. The name is published again when the machine's address changes.
// - While the dev server is down, the route answers a page that says the wiki is starting, with status 503, and
//   reloads into the wiki once it answers.
// - The hook never fails a session: a missing piece is named with its fix, and the hook ends with exit code 0.
// - --stop ends only the keeper the pid file names, read by its command line, and the keeper ends its parts.
import { spawn, spawnSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { connect } from 'node:net';
import { homedir, networkInterfaces, platform } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = 'start:wiki';
const CONFIG_FOLDER = '.vitepress';
const PORT_FLAG = /--port[= ](\d+)/;
const HOST_FLAG = /--host\b/;
const LOOPBACK = ['localhost', '127.0.0.1', '::1'];
// A network port, Ethernet or Wi-Fi: en* on macOS, eth* and wl* on Linux. A VPN or a tunnel is none.
const NETWORK_PORT = /^(en|eth|wl)/;
const SELF_ASSIGNED = '169.254.';
const LOCAL = '127.0.0.1';
const WAIT_MS = 500;
const CACHE = join('node_modules', '.cache', 'coentrify');
const LOG = join(CACHE, 'wiki.log');
const PID = join(CACHE, 'wiki-keeper.pid');
const KEEP_FLAG = '--keep';
const STOP_FLAG = '--stop';
const LOOK_MS = 2_000;
const FIRST_DELAY_MS = 1_000;
const LAST_DELAY_MS = 30_000;
const QUICK_STOP_MS = 10_000;
const CADDY_HOME = join('.config', 'coentrify', 'caddy');
const CADDY_ADMIN = 2019;
const STARTING_PAGE =
  '<!doctype html><meta http-equiv="refresh" content="2"><title>The wiki is starting</title><p>The wiki is starting.</p>';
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

// The dev server settings the wiki's config names, or none where the config does not load.
async function serverConfig(root, wiki) {
  try {
    const require = createRequire(import.meta.url);
    const vitepress = await import(require.resolve('vitepress', { paths: [root, import.meta.dirname] }));
    const config = await vitepress.resolveConfig(resolve(root, wiki), 'serve', 'development');
    return config.vite?.server ?? {};
  } catch {
    return {};
  }
}

// The wiki's port, the --port of its start script or else its config's, and whether the dev server listens
// beyond the loopback, by --host in its start script or a host in its config.
async function wikiServer(root, wiki, script) {
  const flag = script.match(PORT_FLAG);
  const flagged = HOST_FLAG.test(script);
  const config = flag && flagged ? {} : await serverConfig(root, wiki);
  const host = config.host;
  return {
    port: flag ? Number(flag[1]) : config.port,
    onNetwork: flagged || host === true || (typeof host === 'string' && !LOOPBACK.includes(host)),
  };
}

// The address of the machine's network port, Ethernet or Wi-Fi, never a tunnel's or a self-assigned one.
export function networkAddress(interfaces = networkInterfaces()) {
  return Object.entries(interfaces)
    .filter(([name]) => NETWORK_PORT.test(name))
    .flatMap(([, entries]) => entries ?? [])
    .find((entry) => entry.family === 'IPv4' && !entry.internal && !entry.address.startsWith(SELF_ASSIGNED))?.address;
}

function installed(command, probe) {
  return spawnSync(command, probe, { stdio: 'ignore' }).error === undefined;
}

// The project's wiki, read from the main checkout, or a line naming what it lacks.
async function readProject() {
  const root = mainCheckout();
  const settings = existsSync(join(root, 'coentrify.json')) ? JSON.parse(readFileSync(join(root, 'coentrify.json'), 'utf8')) : {};
  const wiki = [settings.folders?.docs ?? 'docs', '.'].find((folder) => existsSync(join(root, folder, CONFIG_FOLDER)));
  if (wiki === undefined) {
    return { root };
  }
  const manifest = existsSync(join(root, 'package.json')) ? JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) : {};
  const script = manifest.scripts?.[SCRIPT];
  if (script === undefined) {
    return { root, wiki, lack: `package.json has no ${SCRIPT} script to start the wiki. Add one with its port ${FIX}` };
  }
  const { port, onNetwork } = await wikiServer(root, wiki, script);
  if (port === undefined) {
    return { root, wiki, lack: `the wiki names no port. Give ${SCRIPT} its --port ${FIX}` };
  }
  const host = settings.wikiDomain === undefined ? undefined : `${settings.wikiDomain}.local`;
  return { root, wiki, port, host, onNetwork };
}

// The keeper the pid file names, where it still runs as the keeper.
function runningKeeper(root) {
  const file = join(root, PID);
  if (!existsSync(file)) {
    return undefined;
  }
  const pid = Number(readFileSync(file, 'utf8').trim());
  const args = spawnSync('ps', ['-o', 'args=', '-p', String(pid)], { encoding: 'utf8' }).stdout.trim();
  return args.includes(fileURLToPath(import.meta.url)) && args.includes(KEEP_FLAG) ? pid : undefined;
}

// The route's text: the name to the port, the Host rewritten to the dev server's own, since a dev server that
// checks its hosts refuses the name, and the starting page while the dev server is down.
export function routeText(host, port) {
  return (
    `http://${host} {\n\treverse_proxy localhost:${port} {\n\t\theader_up Host localhost:${port}\n\t}\n\thandle_errors {\n` +
    `\t\theader Content-Type text/html\n\t\trespond \`${STARTING_PAGE}\` 503\n\t}\n}\n`
  );
}

// Whether the name is published again: where none is published, or the address changed.
export function republish(published, address) {
  return address !== undefined && published !== address;
}

// Writes the route in the machine's Caddy and starts or reloads Caddy where the route is new or Caddy is down.
async function route(host, port) {
  const folder = join(homedir(), CADDY_HOME);
  const caddyfile = join(folder, 'Caddyfile');
  const site = join(folder, 'sites', `${host}.caddy`);
  const text = routeText(host, port);
  mkdirSync(dirname(site), { recursive: true });
  if (!existsSync(caddyfile)) {
    writeFileSync(caddyfile, 'import sites/*.caddy\n');
  }
  const running = await answers(CADDY_ADMIN);
  if (running && existsSync(site) && readFileSync(site, 'utf8') === text) {
    return;
  }
  writeFileSync(site, text);
  // Caddy's output goes to a file, never a pipe: caddy start leaves caddy run behind holding what it was handed,
  // and a pipe held open keeps the call from returning.
  const log = join(folder, 'caddy.log');
  const out = openSync(log, 'w');
  const result = spawnSync('caddy', [running ? 'reload' : 'start', '--config', caddyfile, '--adapter', 'caddyfile'], { stdio: ['ignore', out, out], detached: true });
  closeSync(out);
  if (result.status !== 0) {
    say(`Caddy did not take the route for ${host}: ${readFileSync(log, 'utf8').trim().split('\n').at(-1)} ${FIX}`);
  }
}

// A part the keeper starts again whenever it stops, waiting longer after each quick stop.
class Part {
  constructor(name, start) {
    this.name = name;
    this.start = start;
    this.child = undefined;
    this.delay = FIRST_DELAY_MS;
    this.next = 0;
  }

  up(log) {
    if (this.child !== undefined || Date.now() < this.next) {
      return;
    }
    const started = Date.now();
    const child = this.start(log);
    child.on('error', () => {});
    child.on('exit', () => {
      this.child = undefined;
      this.delay = Date.now() - started < QUICK_STOP_MS ? Math.min(this.delay * 2, LAST_DELAY_MS) : FIRST_DELAY_MS;
      this.next = Date.now() + this.delay;
    });
    this.child = child;
    say(`${this.name} started`);
  }

  down() {
    if (this.child?.pid !== undefined) {
      try {
        process.kill(-this.child.pid, 'SIGTERM');
      } catch {
        // Gone already.
      }
    }
    this.child = undefined;
  }
}

async function keep() {
  const project = await readProject();
  if (project.port === undefined) {
    return;
  }
  const { root, port, host } = project;
  writeFileSync(join(root, PID), String(process.pid));
  const log = openSync(join(root, LOG), 'a');
  const server = new Part('the dev server', (out) =>
    spawn('npm', ['run', SCRIPT], { cwd: root, detached: true, stdio: ['ignore', out, out] }),
  );
  let published;
  let publisher;
  const caddy = host !== undefined && installed('caddy', ['version']);
  const tick = async () => {
    if (!(await answers(port))) {
      server.up(log);
    }
    if (host === undefined) {
      return;
    }
    if (caddy) {
      await route(host, port);
    }
    const address = networkAddress();
    if (republish(published, address) || publisher?.child === undefined) {
      publisher?.down();
      publisher = new Part(`the name ${host} at ${address}`, (out) =>
        platform() === 'darwin'
          ? spawn('dns-sd', ['-P', host.replace(/\.local$/, ''), '_http._tcp', 'local', '80', host, address], { detached: true, stdio: ['ignore', out, out] })
          : spawn('avahi-publish', ['-a', '-R', host, address], { detached: true, stdio: ['ignore', out, out] }),
      );
      published = address;
    }
    publisher.up(log);
  };
  let looking = false;
  const timer = setInterval(async () => {
    if (!looking) {
      looking = true;
      await tick();
      looking = false;
    }
  }, LOOK_MS);
  await tick();
  process.once('SIGTERM', () => {
    clearInterval(timer);
    server.down();
    publisher?.down();
    rmSync(join(root, PID), { force: true });
  });
}

async function stop() {
  const { root } = await readProject();
  const pid = runningKeeper(root);
  if (pid === undefined) {
    say('no keeper runs for this project');
    return;
  }
  process.kill(pid, 'SIGTERM');
  say(`the keeper ${pid} and its parts are stopped`);
}

async function hook() {
  if (process.env.CLAUDE_CODE_REMOTE === 'true') {
    return;
  }
  const project = await readProject();
  if (project.wiki === undefined) {
    return;
  }
  if (project.lack !== undefined) {
    say(project.lack);
    return;
  }
  const { root, port, host, onNetwork } = project;
  if (runningKeeper(root) === undefined) {
    mkdirSync(join(root, CACHE), { recursive: true });
    const log = openSync(join(root, LOG), 'a');
    const keeper = spawn(process.execPath, [fileURLToPath(import.meta.url), KEEP_FLAG], { cwd: root, detached: true, stdio: ['ignore', log, log] });
    writeFileSync(join(root, PID), String(keeper.pid));
    keeper.unref();
  }
  say(`at http://localhost:${port}, kept up by its keeper, its output in ${LOG}`);
  if (host === undefined) {
    return;
  }
  const address = networkAddress();
  if (address === undefined) {
    say(`${host} is not published, since this machine has no address on an Ethernet or Wi-Fi network`);
    return;
  }
  const direct = onNetwork ? `http://${address}:${port}` : undefined;
  const publisher = platform() === 'darwin' ? 'dns-sd' : 'avahi-publish';
  if (!['darwin', 'linux'].includes(platform()) || !installed(publisher, ['--version'])) {
    say(`${host} is not announced, since this system has no mDNS publisher: dns-sd on macOS or avahi-publish on Linux ${FIX}`);
  }
  if (installed('caddy', ['version'])) {
    say(direct === undefined ? `at http://${host}` : `at http://${host}, and at ${direct} for a device that does not resolve .local`);
  } else {
    say(`${host} has no route, since Caddy is not installed. Install Caddy to serve the wiki on port 80 ${FIX}`);
  }
  if (direct === undefined) {
    say(`the dev server listens on this machine alone, so a device that does not resolve .local has no address. Give ${SCRIPT} its --host ${FIX}`);
  } else if (!installed('caddy', ['version'])) {
    say(`at ${direct} on the network`);
  }
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const unread = process.argv.slice(2).find((word) => word !== KEEP_FLAG && word !== STOP_FLAG);
  if (unread !== undefined) {
    console.error(`wiki-start: ${unread} is no option of the script, and nothing was started. usage: wiki-start.mjs [${KEEP_FLAG} | ${STOP_FLAG}]`);
    process.exitCode = 2;
  } else if (process.argv.includes(KEEP_FLAG)) {
    await keep();
  } else if (process.argv.includes(STOP_FLAG)) {
    await stop();
  } else {
    await hook();
  }
}
