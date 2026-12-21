// The cases of the Steam Upload Guard spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { Project } from './project.mjs';

const VALID = { app: 1234560, depots: { windows: 1234561, linux: 1234562 }, branches: { acc: 'beta', main: 'default' } };

let project;
beforeEach(() => {
  project = new Project();
});
afterEach(() => project.remove());

const guard = (config, branch) => {
  if (config !== undefined) {
    project.write('steam.json', typeof config === 'string' ? config : JSON.stringify(config));
  }
  return project.run('steam-upload-guard.mjs', ...(branch === undefined ? [] : [branch]));
};

test('a mapped beta branch passes and prints the app, the depots and the branch to set live', () => {
  const result = guard(VALID, 'acc');
  assert.equal(result.status, 0);
  assert.deepEqual(JSON.parse(result.output.trim().split('\n').at(-1)), { app: 1234560, depots: VALID.depots, setLive: 'beta' });
});

test('a branch mapped to the default branch passes with an empty setLive, and says it goes live by hand', () => {
  const result = guard(VALID, 'main');
  assert.equal(result.status, 0);
  assert.match(result.output, /sets it live in Steamworks/);
  assert.match(result.output, /"setLive":""/);
});

test('a git branch left out of branches refuses, naming Steam Release Branches', () => {
  const result = guard(VALID, 'feature/x');
  assert.equal(result.status, 1);
  assert.match(result.output, /git ref feature\/x has no Steam branch.*Steam Release Branches/);
});

test('a version tag matches a key ending in *, and a ref of its own key wins over the pattern', () => {
  const config = { ...VALID, branches: { main: 'beta', 'v*': 'default', 'v0.9.0': 'beta' } };
  assert.match(guard(config, 'v1.2.0').output, /"setLive":""/);
  assert.match(guard(config, 'v0.9.0').output, /"setLive":"beta"/);
  assert.equal(guard(config, 'release/1.2').status, 1);
});

test('a missing steam.json refuses, naming Steam Depots', () => {
  const result = guard(undefined, 'acc');
  assert.equal(result.status, 1);
  assert.match(result.output, /steam\.json is missing.*Steam Depots/);
});

test('a steam.json that is no JSON refuses', () => {
  assert.equal(guard('{ app: ', 'acc').status, 1);
});

test('an unset app ID refuses, and so does a placeholder of zero', () => {
  assert.match(guard({ ...VALID, app: undefined }, 'acc').output, /app is undefined/);
  assert.equal(guard({ ...VALID, app: 0 }, 'acc').status, 1);
});

test('an empty depots, a depot as a string, a repeated depot and a depot equal to the app refuse', () => {
  assert.equal(guard({ ...VALID, depots: {} }, 'acc').status, 1);
  assert.match(guard({ ...VALID, depots: { windows: '1234561' } }, 'acc').output, /the windows depot is "1234561"/);
  assert.match(guard({ ...VALID, depots: { windows: 1234561, linux: 1234561 } }, 'acc').output, /the linux depot repeats 1234561/);
  assert.match(guard({ ...VALID, depots: { windows: 1234560 } }, 'acc').output, /the windows depot is the app ID/);
});

test('no branch named ends with exit code 2', () => {
  project.write('steam.json', JSON.stringify(VALID));
  assert.equal(project.run('steam-upload-guard.mjs').status, 2);
});
