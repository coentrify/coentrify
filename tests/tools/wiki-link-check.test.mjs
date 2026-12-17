// The cases of the Wiki Link Check spec, run against the base script as a Claude Code Stop hook.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

let project;
afterEach(() => {
  project?.remove();
  project = undefined;
});

const SETTINGS = { wikiDomain: 'lamp' };
const MANIFEST = JSON.stringify({ scripts: { 'start:wiki': 'vitepress dev docs --port 41737' } });

function stop(reply, { active = false, settings = SETTINGS, manifest = MANIFEST } = {}) {
  project = new Project(settings).write('package.json', manifest);
  return project.hook('wiki-link-check.mjs', JSON.stringify({ stop_hook_active: active, last_assistant_message: reply }));
}

test('a link to a wiki page by localhost refuses, naming the page on the .local name and VitePress Wiki', () => {
  const result = stop('The refine list is at [Refine](http://localhost:41737/development/refine).');
  assert.equal(result.status, 2);
  assert.match(result.output, /http:\/\/localhost:41737\/development\/refine as http:\/\/lamp\.local\/development\/refine/);
  assert.match(result.output, /\(VitePress Wiki, The Domain\)/);
});

test('a bare address, 127.0.0.1 and a sentence end refuse, the address on the name without the point', () => {
  const result = stop('Open localhost:41737 or 127.0.0.1:41737/changelog.');
  assert.equal(result.status, 2);
  assert.match(result.output, /localhost:41737 as http:\/\/lamp\.local,/);
  assert.match(result.output, /127\.0\.0\.1:41737\/changelog as http:\/\/lamp\.local\/changelog \(/);
});

test('the name, another port, a longer port and an address in code pass', () => {
  assert.equal(stop('See http://lamp.local/development/refine.').status, 0);
  assert.equal(stop('The app runs at http://localhost:5173.').status, 0);
  assert.equal(stop('Nothing on localhost:417370.').status, 0);
  assert.equal(stop('Run:\n\n```\ncurl http://localhost:41737/\n```\n\nand `localhost:41737` answers.').status, 0);
});

test('a project without wikiDomain or the port, and a turn a stop hook already refused, pass', () => {
  const reply = 'See http://localhost:41737/';
  assert.equal(stop(reply, { settings: {} }).status, 0);
  assert.equal(stop(reply, { manifest: JSON.stringify({ scripts: { 'start:wiki': 'vitepress dev docs' } }) }).status, 0);
  assert.equal(stop(reply, { active: true }).status, 0);
});

test('without the field, the hook reads the last reply in the transcript', () => {
  project = new Project(SETTINGS).write('package.json', MANIFEST);
  const transcript = [
    { type: 'user', message: { content: 'Where is it?' } },
    { type: 'assistant', message: { content: [{ type: 'text', text: 'At http://localhost:41737/features' }] } },
  ]
    .map((entry) => JSON.stringify(entry))
    .join('\n');
  project.write('transcript.jsonl', transcript);
  const result = project.hook('wiki-link-check.mjs', JSON.stringify({ stop_hook_active: false, transcript_path: `${project.root}/transcript.jsonl` }));
  assert.equal(result.status, 2);
  assert.match(result.output, /as http:\/\/lamp\.local\/features/);
});
