// Every standard adopted into a project whose docs hold its standards, held against every check that reads a commit: no
// check refuses the package's own pages.
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Project } from './project.mjs';

const REPOSITORY = fileURLToPath(new URL('../../', import.meta.url));
const SCRIPTS = join(REPOSITORY, 'tools/scripts');
const SOURCE = 'node_modules/coentrify/src';
const VERSION = '1.0.0';
const STANDARDS = 'docs/standards';

// The checks that read what a commit stages, each with its arguments.
const CHECKS = {
  'anchor-check': [],
  'cause-check': [],
  'cleared-ideas-check': [],
  'coentrify-json-check': ['--staged'],
  'image-check': [],
  'kind-check': [],
  'names-check': [],
  'part-tree-check': [],
  'wiki-page-check': [],
  'work-tags': ['--staged'],
  'writing-check': [],
};

// The scripts that look at the stage and judge no page by its words.
const LEFT_OUT = {
  'check-assets': 'reads the assets of the design docs', lesson: 'writes one entry', 'log-alone-check': 'reads the message against the paths', 'plan-check': 'reads the plan and the entry point alone', 'ticket-id-check': 'reads the message against the tickets',
};

let project;
before(() => {
  project = new Project({ version: VERSION, workflow: 'tickets', folders: { docs: 'docs', standards: STANDARDS }, modules: {} });
  mkdirSync(join(project.root, SOURCE), { recursive: true });
  for (const folder of ['standards', 'tools']) {
    cpSync(join(REPOSITORY, folder), join(project.root, SOURCE, folder), { recursive: true });
  }
  project.commit({
    '.gitignore': 'node_modules\n',
    'package.json': '{}',
    'node_modules/coentrify/package.json': JSON.stringify({ name: 'coentrify', version: VERSION }),
    'docs/index.md': '# Shop\n',
    'docs/ideas/dump.md': '# The Dump\n\nThe raw ideas.\n\n- A door that sings a song\n',
    [`${STANDARDS}/overview.md`]: '# Standards\n',
  });
  const modules = readdirSync(join(REPOSITORY, 'standards'), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);
  const { status, output } = project.run('coentrify-update.mjs', '--adopt', ...modules);
  assert.equal(status, 0, output);
  project.git('add', '-A');
});
after(() => project?.remove());

test('the commit holds every standard of the package', () => {
  const pages = (folder) => readdirSync(folder, { recursive: true }).filter((name) => name.endsWith('.md')).length;
  const staged = project.git('diff', '--cached', '--name-only', '--', STANDARDS).split('\n').filter((name) => name.endsWith('.md')).length;
  assert.ok(staged > 600, `the commit holds only ${staged} pages`);
  assert.equal(pages(join(project.root, STANDARDS)), pages(join(REPOSITORY, 'standards')));
});

test('every script that reads what a commit stages is held here, or says why not', () => {
  const readers = readdirSync(SCRIPTS)
    .filter((name) => name.endsWith('.mjs'))
    .filter((name) => {
      const text = readFileSync(join(SCRIPTS, name), 'utf8');
      return text.startsWith('#!') && /'--cached'|'--staged'|\bstage[ds]\w*\(/.test(text);
    })
    .map((name) => name.replace('.mjs', ''));
  assert.ok(readers.length > 0);
  assert.deepEqual(readers.filter((name) => !(name in CHECKS) && !(name in LEFT_OUT)), []);
});

for (const [name, args] of Object.entries(CHECKS)) {
  test(`${name} refuses no standard a project adopts`, () => {
    const { status, output } = project.run(`${name}.mjs`, ...args);
    assert.equal(status, 0, output.slice(0, 2000));
    assert.doesNotMatch(output, /^warning:/m);
  });
}
