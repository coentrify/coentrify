// Every base script that writes something refuses a word it does not read, and writes nothing then.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const LOG = '# Healing\n';
const CALLS = {
  'changelog-append': ['docs/changes.md', '- The door opens `10:00`', '--dry-run'],
  'coentrify-update': ['--apply', '--dry-run'],
  'healing-append': ['docs/healing.md', 'the door fell', 'a hinge', 'HEAD', '--dry-run'],
  lesson: ['write', 'docs/door.md', '--dry-run', 'yes'],
  'log-append': ['--dry-run'],
  'names-check': ['--fix', '--dry-run'],
  room: ['--wait', '1', '--dry-run', '--', 'touch', 'ran.txt'],
  'unlink-missing-standards': ['standards', '--dry-run'],
  'wiki-start': ['--dry-run'],
};

let project;
afterEach(() => project?.remove());

for (const [name, args] of Object.entries(CALLS)) {
  test(`${name} refuses a word it does not read, names it or its usage, and writes nothing`, () => {
    project = new Project({ version: '0.12.0', workflow: 'tickets' }).commit({
      'docs/changes.md': '# Changes\n', 'docs/healing.md': LOG, 'docs/door.md': '# The Door\n', 'standards/overview.md': '# Overview\n\n- [Gone](gone.md) - a page that is not there\n',
    });
    const { status, output } = project.withinIn('.', { COENTRIFY_ROOM: `${project.root}/.git/room` }, `${name}.mjs`, '{}', ...args);
    assert.notEqual(status, 0, output);
    assert.match(output, /--dry-run|usage/i);
    assert.equal(project.git('status', '--porcelain'), '');
  });
}
