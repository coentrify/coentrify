// The cases of the Steam Store Pack Check spec, run against the base script and the sizes table of the
// Steam Store Assets standard.
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { Project } from './project.mjs';

const PACK = 'steam/store-pack';

// The first bytes of a PNG, its signature and its header chunk, enough for the check to read its size.
function png(width, height) {
  const bytes = Buffer.alloc(33);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(bytes, 0);
  bytes.writeUInt32BE(13, 8);
  bytes.write('IHDR', 12, 'ascii');
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  return bytes;
}

// A JPEG's start, an APP0 segment, then a baseline frame header that carries its size.
function jpg(width, height) {
  const app0 = Buffer.from([0xff, 0xe0, 0x00, 0x10, ...Buffer.from('JFIF\0'), 1, 1, 0, 0, 1, 0, 1, 0, 0]);
  const frame = Buffer.alloc(19);
  frame.writeUInt16BE(0xffc0, 0);
  frame.writeUInt16BE(17, 2);
  frame[4] = 8;
  frame.writeUInt16BE(height, 5);
  frame.writeUInt16BE(width, 7);
  return Buffer.concat([Buffer.from([0xff, 0xd8]), app0, frame]);
}

function fullPack() {
  return {
    'header-capsule.png': png(920, 430),
    'small-capsule.png': png(462, 174),
    'main-capsule.png': png(1232, 706),
    'vertical-capsule.png': png(748, 896),
    'screenshot-1.png': png(1920, 1080),
    'screenshot-2.png': png(1920, 1080),
    'screenshot-3.png': png(2560, 1440),
    'screenshot-4.png': png(3840, 2160),
    'screenshot-5.png': png(1920, 1080),
    'library-capsule.png': png(600, 900),
    'library-header.png': png(920, 430),
    'library-hero.png': png(3840, 1240),
    'library-logo.png': png(1280, 400),
    'app-icon.jpg': jpg(184, 184),
    'shortcut-icon.png': png(256, 256),
  };
}

let project;
beforeEach(() => {
  project = new Project();
});
afterEach(() => project.remove());

const check = (files, folder = PACK) => {
  for (const [name, bytes] of Object.entries(files)) {
    project.write(`${folder}/${name}`, bytes);
  }
  return project.run('steam-store-pack-check.mjs');
};

test('a full pack at every size passes, the optional page background left out', () => {
  const result = check(fullPack());
  assert.equal(result.status, 0, result.output);
});

test('a missing required file refuses, naming the asset and the standard', () => {
  const files = fullPack();
  delete files['library-hero.png'];
  const result = check(files);
  assert.equal(result.status, 1);
  assert.match(result.output, /library-hero\.png: the Library Hero needs its file.*Steam Store Assets/);
});

test('a capsule off its size refuses, naming both sizes', () => {
  const result = check({ ...fullPack(), 'header-capsule.png': png(460, 215) });
  assert.equal(result.status, 1);
  assert.match(result.output, /460x215, where Steamworks takes 920x430/);
});

test('four screenshots refuse, and a screenshot off 16:9 or under 1920x1080 refuses', () => {
  const four = fullPack();
  delete four['screenshot-5.png'];
  assert.match(check(four).output, /at least 5 files, 4 found/);
  project.remove();
  project = new Project();
  assert.match(check({ ...fullPack(), 'screenshot-5.png': png(1920, 1200) }).output, /1920x1200, where Steamworks takes at least 1920x1080 at 16:9/);
  project.remove();
  project = new Project();
  assert.equal(check({ ...fullPack(), 'screenshot-5.png': png(1280, 720) }).status, 1);
});

test('a library logo passes at 720 tall, and refuses at neither 1280 wide nor 720 tall', () => {
  assert.equal(check({ ...fullPack(), 'library-logo.png': png(900, 720) }).status, 0);
  assert.equal(check({ ...fullPack(), 'library-logo.png': png(900, 700) }).status, 1);
});

test('an app icon saved as a PNG under its JPG name refuses as no JPG', () => {
  const result = check({ ...fullPack(), 'app-icon.jpg': png(184, 184) });
  assert.equal(result.status, 1);
  assert.match(result.output, /app-icon\.jpg: the App Icon is no JPG/);
});

test('the pack is read from storePack in steam.json', () => {
  project.write('steam.json', JSON.stringify({ storePack: 'art/steam' }));
  assert.equal(check(fullPack(), 'art/steam').status, 0);
});

test('a missing pack folder refuses, naming the fix', () => {
  const result = project.run('steam-store-pack-check.mjs');
  assert.equal(result.status, 1);
  assert.match(result.output, /store pack steam\/store-pack is missing/);
});
