// The cases of the Log Append spec, run against the base script.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const LOG = 'docs/records/log';
const FIRST = `${LOG}/2026-09-13.md`;

let project;
afterEach(() => project?.remove());

const read = (path) => readFileSync(join(project.root, path), 'utf8');
const append = (moment) => project.run('log-append.mjs', '--at', moment);

test('at 21:00 a message goes on the page of its date', () => {
  project = new Project().commitAt('2026-09-14T10:00', { [`${LOG}/2026-09-14.md`]: '# 2026-09-14 - DEV day 1\n\n## 10:00\n\nA request.\n' });
  const result = append('2026-09-14T21:00');
  assert.equal(result.status, 0, result.output);
  assert.match(read(`${LOG}/2026-09-14.md`), /A request\.\n\n## 21:00\n$/);
});

test('at 00:30 a message goes on the page of the day before', () => {
  project = new Project().commitAt('2026-09-14T10:00', { [`${LOG}/2026-09-14.md`]: '# 2026-09-14 - DEV day 1\n\n## 10:00\n' });
  append('2026-09-15T00:30');
  assert.match(read(`${LOG}/2026-09-14.md`), /## 00:30\n$/);
});

test('at 04:10 a new page opens with its H1 and the next DEV day', () => {
  project = new Project()
    .commitAt('2026-09-13T10:00', { [FIRST]: '# 2026-09-13 - DEV day 1\n' })
    .commitAt('2026-09-14T12:00', { 'readme.md': '# Readme\n' });
  append('2026-09-15T04:10');
  assert.equal(read(`${LOG}/2026-09-15.md`), '# 2026-09-15 - DEV day 3\n\n## 04:10\n');
});

test('a commit at 01:00 counts toward the day before', () => {
  project = new Project()
    .commitAt('2026-09-13T10:00', { [FIRST]: '# 2026-09-13 - DEV day 1\n' })
    .commitAt('2026-09-14T12:00', { 'a.md': '# A\n' })
    .commitAt('2026-09-15T01:00', { 'b.md': '# B\n' });
  append('2026-09-16T10:00');
  assert.match(read(`${LOG}/2026-09-16.md`), /^# 2026-09-16 - DEV day 3\n/);
});

test('a day without a commit adds nothing to the count', () => {
  project = new Project()
    .commitAt('2026-09-13T10:00', { [FIRST]: '# 2026-09-13 - DEV day 1\n' })
    .commitAt('2026-09-15T12:00', { 'a.md': '# A\n' });
  append('2026-09-16T10:00');
  assert.match(read(`${LOG}/2026-09-16.md`), /^# 2026-09-16 - DEV day 3\n/);
});

test('a log without a page of DEV day 1 starts at DEV day 1', () => {
  project = new Project().commitAt('2026-09-13T10:00', { 'readme.md': '# Readme\n' });
  append('2026-09-14T09:00');
  assert.equal(read(`${LOG}/2026-09-14.md`), '# 2026-09-14 - DEV day 1\n\n## 09:00\n');
});

test('--help prints the usage and an unknown argument refuses, both leaving the log as it was', () => {
  project = new Project().commitAt('2026-09-14T10:00', { [`${LOG}/2026-09-14.md`]: '# 2026-09-14 - DEV day 1\n' });
  const before = read(`${LOG}/2026-09-14.md`);
  const help = project.run('log-append.mjs', '--help');
  assert.equal(help.status, 0);
  assert.match(help.output, /usage: log-append\.mjs/);
  const unknown = project.run('log-append.mjs', '--now');
  assert.equal(unknown.status, 2);
  assert.match(unknown.output, /nothing was appended/);
  assert.equal(read(`${LOG}/2026-09-14.md`), before);
  assert.equal(append('2026-09-14T11:00').status, 0);
  assert.match(read(`${LOG}/2026-09-14.md`), /## 11:00\n$/);
});

test('a minute the last heading carries gets no second heading, and the next minute gets its own', () => {
  const page = `${LOG}/2026-09-14.md`;
  const text = '# 2026-09-14 - DEV day 1\n\n## 15:21\n\nA request.\n';
  project = new Project().commitAt('2026-09-14T10:00', { [page]: text });
  const same = append('2026-09-14T15:21');
  assert.equal(same.status, 0, same.output);
  assert.match(same.output, /2026-09-14\.md/);
  assert.equal(read(page), text);
  append('2026-09-14T15:22');
  assert.match(read(page), /A request\.\n\n## 15:22\n$/);
});

test('without a page of DEV day 1, the count goes on from the newest page that carries a DEV day', () => {
  project = new Project()
    .commitAt('2026-09-13T10:00', { [`${LOG}/2026-09-10.md`]: '# 2026-09-10 - day 7\n', [`${LOG}/2026-09-12.md`]: '# 2026-09-12 - DEV day 14\n', [FIRST]: '# 2026-09-13 - DEV day 15\n' })
    .commitAt('2026-09-14T12:00', { 'a.md': '# A\n' });
  append('2026-09-15T10:00');
  assert.match(read(`${LOG}/2026-09-15.md`), /^# 2026-09-15 - DEV day 17\n/);
});

test('a history cut short, such as a shallow clone, leaves the count standing', () => {
  project = new Project()
    .commitAt('2026-09-13T10:00', { [`${LOG}/2026-08-01.md`]: '# 2026-08-01 - DEV day 1\n', [FIRST]: '# 2026-09-13 - DEV day 30\n' });
  append('2026-09-14T10:00');
  assert.match(read(`${LOG}/2026-09-14.md`), /^# 2026-09-14 - DEV day 31\n/);
});
