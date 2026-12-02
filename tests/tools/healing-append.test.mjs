// The cases of the Healing Append spec, run against the base script.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { Project } from './project.mjs';

const LOG = 'docs/records/healing-log.md';
const ENTRY = /^- \d{4}-\d{2}-\d{2} - [^-]+ - [^-]+ - \w+$/;

let project;
beforeEach(() => {
  project = new Project().commit({ 'readme.md': '# Readme\n' });
});
afterEach(() => project.remove());

const log = () => readFileSync(join(project.root, LOG), 'utf8');
const append = (...parts) => project.run('healing-append.mjs', LOG, ...parts);

test('two appends give two lines in the same shape, under the title of a new log', () => {
  assert.equal(append('a commit followed a git add', 'the commit gate refuses it').status, 0);
  const head = project.git('rev-parse', 'HEAD').trim();
  assert.equal(append('a spec named a gone page', 'the anchor check reads specs', head).status, 0);
  const lines = log().split('\n');
  assert.equal(lines[0], '# Healing Log');
  assert.equal(lines[1], '');
  assert.match(lines[2], ENTRY);
  assert.match(lines[3], ENTRY);
  assert.match(lines[3], new RegExp(` - ${project.git('rev-parse', '--short', 'HEAD').trim()}$`));
});

test('a part with " - " or a semicolon refuses and changes nothing', () => {
  assert.equal(append('a commit - then another', 'a check').status, 1);
  assert.equal(append('a commit', 'a check; and a rule').status, 1);
  assert.equal(append('', 'a check').status, 1);
  assert.equal(existsSync(join(project.root, LOG)), false);
});

test('a placeholder that names no commit refuses, and the log stays as it was', () => {
  assert.equal(append('a commit followed a git add', 'the commit gate refuses it').status, 0);
  const before = log();
  const result = append('a spec named a gone page', 'the anchor check reads specs', 'abc1234');
  assert.equal(result.status, 1);
  assert.match(result.output, /git knows no commit abc1234/);
  assert.equal(log(), before);
});
