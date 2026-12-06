// The cases of the Wiki Address Gate spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { MATCHER } from '../../tools/scripts/wiki-address-gate.mjs';
import { Project } from './project.mjs';

let project;
afterEach(() => project?.remove());

const SETTINGS = { wikiDomain: 'lamp' };
const MANIFEST = JSON.stringify({ scripts: { 'start:wiki': 'vitepress dev docs --port 41737' } });

function gate(input, settings = SETTINGS) {
  project = new Project(settings).write('package.json', MANIFEST);
  return project.hook('wiki-address-gate.mjs', JSON.stringify({ tool_name: 'mcp__Claude_Browser__navigate', tool_input: input }));
}

test('a navigate to the wiki by its name refuses, naming the localhost address and VitePress Wiki', () => {
  const result = gate({ url: 'http://lamp.local/features/lamp' });
  assert.equal(result.status, 2);
  assert.match(result.output, /lamp\.local is the wiki's name for the director's devices.*Open the wiki at http:\/\/localhost:41737.*\(VitePress Wiki\)/);
});

test('an address without its scheme, and a step inside a batch, refuse', () => {
  assert.equal(gate({ url: 'lamp.local:80/changelog' }).status, 2);
  project.remove();
  assert.equal(gate({ actions: [{ action: 'click' }, { action: 'navigate', url: 'https://LAMP.local' }] }).status, 2);
});

test('a text that only names the host, another host and a localhost address pass', () => {
  assert.equal(gate({ summary: 'Check the page on lamp.local', url: 'http://localhost:41737' }).status, 0);
  project.remove();
  assert.equal(gate({ url: 'http://lamplight.local/' }).status, 0);
});

test('a project without wikiDomain passes every call', () => {
  assert.equal(gate({ url: 'http://lamp.local/' }, {}).status, 0);
});

test('the matcher takes every browser tool and no other tool', () => {
  const matcher = new RegExp(`^(?:${MATCHER})$`);
  for (const tool of ['mcp__Claude_Browser__navigate', 'mcp__remote-devices__Claude_Browser__computer', 'mcp__claude-in-chrome__navigate']) {
    assert.match(tool, matcher);
  }
  for (const tool of ['Bash', 'WebFetch', 'mcp__claude-artifacts__read_artifact', 'mcp__computer-use__screenshot']) {
    assert.doesNotMatch(tool, matcher);
  }
});
