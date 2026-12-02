// The cases of the Ticket Id Check spec, run against the base script.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => project?.remove());

function stagingCode(settings = { workflow: 'tickets' }) {
  project = new Project(settings).commit({}).stage({ 'src/upload.ts': 'export const retries = 3;\n' });
  return project;
}

test('a commit of code with a ticket id as its scope passes', () => {
  assert.equal(stagingCode().message('ticket-id-check.mjs', 'feat(FEAT-123): the upload retries\n').status, 0);
});

test("a merge with a story's id passes", () => {
  assert.equal(stagingCode().message('ticket-id-check.mjs', 'feat(STORY-1): users sign up and sign in\n').status, 0);
});

test('a commit of code with a freeform scope refuses, naming the form', () => {
  const result = stagingCode().message('ticket-id-check.mjs', 'feat(upload): the upload retries\n');
  assert.equal(result.status, 1);
  assert.match(result.output, /src\/upload\.ts/);
  assert.match(result.output, /feat\(FEAT-123\): description/);
});

test('a commit of code with the id where the type goes refuses', () => {
  assert.equal(stagingCode().message('ticket-id-check.mjs', 'FEAT-123: the upload retries\n').status, 1);
});

test('a commit of docs alone passes with a freeform scope', () => {
  project = new Project({ workflow: 'tickets' }).commit({}).stage({ 'docs/records/log/2026-12-02.md': '# 2026-12-02\n', 'readme.md': '# Readme\n' });
  assert.equal(project.message('ticket-id-check.mjs', 'docs(log): the request of the day\n').status, 0);
});

test('a project on the simple workflow passes a commit of code with a freeform scope', () => {
  assert.equal(stagingCode({ workflow: 'simple' }).message('ticket-id-check.mjs', 'feat(upload): the upload retries\n').status, 0);
});

test("a commit of the wiki's tooling inside the docs takes an id", () => {
  project = new Project({ workflow: 'tickets' }).commit({}).stage({ 'docs/.vitepress/theme/lists.mjs': 'export const lists = [];\n' });
  assert.equal(project.message('ticket-id-check.mjs', 'docs(wiki): the lists move\n').status, 1);
});

test("a commit that brings a ticket into the archive takes its id", () => {
  const open = 'docs/development/features/feat-12-the-hall.md';
  project = new Project({ workflow: 'tickets' }).commit({ [open]: '# The Hall\n' });
  mkdirSync(join(project.root, 'docs/development/archive/features'), { recursive: true });
  project.git('mv', open, 'docs/development/archive/features/feat-12-the-hall.md');
  const refused = project.message('ticket-id-check.mjs', 'docs(tickets): the hall lands\n');
  assert.equal(refused.status, 1);
  assert.match(refused.output, /docs\(FEAT-12\)/);
  assert.equal(project.message('ticket-id-check.mjs', 'docs(FEAT-12): the hall lands\n').status, 0);
});

test("a commit that archives a story and its tickets passes with the story's id", () => {
  project = new Project({ workflow: 'tickets' }).commit({
    'docs/development/stories/story-1-the-hall.md': '# The Hall\n',
    'docs/development/features/feat-12-the-door.md': '# The Door\n',
  });
  mkdirSync(join(project.root, 'docs/development/archive/stories'), { recursive: true });
  mkdirSync(join(project.root, 'docs/development/archive/features'), { recursive: true });
  project.git('mv', 'docs/development/stories/story-1-the-hall.md', 'docs/development/archive/stories/story-1-the-hall.md');
  project.git('mv', 'docs/development/features/feat-12-the-door.md', 'docs/development/archive/features/feat-12-the-door.md');
  assert.equal(project.message('ticket-id-check.mjs', 'docs(STORY-1): the hall is accepted\n').status, 0);
});

test('a page renamed inside the archive passes with a freeform scope', () => {
  const archived = 'docs/development/archive/features/feat-12-the-hall.md';
  project = new Project({ workflow: 'tickets' }).commit({ [archived]: '# The Hall\n' });
  project.git('mv', archived, 'docs/development/archive/features/feat-12-the-great-hall.md');
  assert.equal(project.message('ticket-id-check.mjs', 'docs(tickets): a name fits the hall\n').status, 0);
});
