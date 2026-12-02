// The cases of the Changelog Append spec, run against the base script.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { Project } from './project.mjs';

const PAGE = 'docs/records/changelog/0.2.0.md';
const OPEN = '# 0.2.0 - DEV day 4\n\n## Changed\n\n- The upload retries `09:12`\n';

let project;
beforeEach(() => {
  project = new Project().commit({ [PAGE]: OPEN });
});
afterEach(() => project.remove());

const page = () => readFileSync(join(project.root, PAGE), 'utf8');
const append = (entry) => project.run('changelog-append.mjs', PAGE, entry);

test('one bullet with its time is appended at the bottom', () => {
  assert.equal(append('- The list sorts by date `14:03`').status, 0);
  assert.equal(page(), `${OPEN}- The list sorts by date \`14:03\`\n`);
});

test('two bullets, a semicolon or a missing time refuses and changes nothing', () => {
  for (const entry of ['- One `14:03`\n- Two `14:04`', '- One thing; another `14:03`', '- The list sorts by date']) {
    assert.equal(append(entry).status, 1, entry);
    assert.equal(page(), OPEN);
  }
});

test('an entry with a heading, or a page with another section, refuses', () => {
  assert.equal(append('## Added `14:03`').status, 1);
  project.write(PAGE, `${OPEN}\n## Fixed\n`);
  assert.equal(append('- The list sorts by date `14:03`').status, 1);
});

test('the script refuses while a merge is in progress', () => {
  project.write('.git/MERGE_HEAD', `${project.git('rev-parse', 'HEAD')}`);
  const result = append('- The list sorts by date `14:03`');
  assert.equal(result.status, 1);
  assert.match(result.output, /a merge is in progress/);
  assert.equal(page(), OPEN);
});
