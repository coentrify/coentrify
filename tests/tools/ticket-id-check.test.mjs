// The cases of the Ticket Id Check spec, run against the base script.
import assert from 'node:assert/strict';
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
