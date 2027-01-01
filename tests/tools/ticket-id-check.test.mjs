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

const pageOf = (id) => `---\nid: ${id}\n---\n\n# The Upload\n`;
const FILED = 'docs/development/features/feat-12-the-upload.md';

test('an id no page holds refuses, in a project that holds pages', () => {
  project = new Project({ workflow: 'tickets' }).commit({ [FILED]: pageOf('FEAT-12') }).stage({ 'src/upload.ts': 'export const retries = 3;\n' });
  const refused = project.message('ticket-id-check.mjs', 'feat(FEAT-21): the upload retries\n');
  assert.equal(refused.status, 1);
  assert.match(refused.output, /FEAT-21 names no page under docs\/development, on this branch or on main/);
  assert.equal(project.message('ticket-id-check.mjs', 'feat(FEAT-12): the upload retries\n').status, 0);
  assert.equal(project.message('ticket-id-check.mjs', 'feat(FEAT-1): the upload retries\n').status, 1, 'an id another one opens with');
});

test('a page the commit brings, one in the archive and one only main holds count', () => {
  project = new Project({ workflow: 'tickets' }).commit({ 'docs/development/archive/bugs/bug-3-the-door.md': pageOf('BUG-3') });
  project.git('branch', 'side');
  project.commit({ [FILED]: pageOf('FEAT-12') });
  project.git('checkout', '-q', 'side');
  project.stage({ 'src/upload.ts': 'export const retries = 3;\n', 'docs/development/stories/story-7-uploads.md': pageOf('STORY-7') });
  for (const id of ['BUG-3', 'FEAT-12', 'STORY-7']) {
    const { status, output } = project.message('ticket-id-check.mjs', `feat(${id}): the upload retries\n`);
    assert.equal(status, 0, `${id}: ${output}`);
  }
  assert.equal(project.message('ticket-id-check.mjs', 'feat(FEAT-13): the upload retries\n').status, 1);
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

test("a story's merge that archives several of its tickets passes under the story's id, and another story's id refuses", () => {
  const open = (id) => `docs/development/debt/${id}-a-fix.md`;
  const page = (id) => `---\nid: ${id.toUpperCase()}\nstory: STORY-84\n---\n\n# A Fix\n`;
  project = new Project({ workflow: 'tickets' }).commit({ [open('debt-56')]: page('debt-56'), [open('debt-57')]: page('debt-57') });
  mkdirSync(join(project.root, 'docs/development/archive/debt'), { recursive: true });
  project.git('mv', open('debt-56'), 'docs/development/archive/debt/debt-56-a-fix.md');
  project.git('mv', open('debt-57'), 'docs/development/archive/debt/debt-57-a-fix.md');
  assert.equal(project.message('ticket-id-check.mjs', 'merge(STORY-84): the fixes land\n').status, 0);
  const refused = project.message('ticket-id-check.mjs', 'merge(STORY-85): the fixes land\n');
  assert.equal(refused.status, 1);
  assert.match(refused.output, /DEBT-56, DEBT-57/);
});

test('an edit of a page already in the archive asks nothing of the scope, and a page added there still does', () => {
  const archived = 'docs/development/archive/docs/docs-23-the-guide.md';
  project = new Project({ workflow: 'tickets' }).commit({ [archived]: '# The Guide\n\n[Map](/old/map)\n' });
  project.stage({ [archived]: '# The Guide\n\n[Map](/new/map)\n' });
  assert.equal(project.message('ticket-id-check.mjs', 'merge(STORY-87): the map moves\n').status, 0);
  project.stage({ 'docs/development/archive/docs/docs-24-the-index.md': '# The Index\n' });
  const refused = project.message('ticket-id-check.mjs', 'merge(STORY-87): the map moves\n');
  assert.equal(refused.status, 1);
  assert.match(refused.output, /DOCS-24/);
});
