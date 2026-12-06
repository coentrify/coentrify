// The cases of the Image Check spec, run against the base script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const BIG = 'x'.repeat(300_001);
const SMALL = 'x'.repeat(10);

let project;
afterEach(() => project?.remove());

test('an added image past the cap refuses, naming the image, its size and the cap', () => {
  project = new Project().commit({}).stage({ 'docs/features/lamp.png': BIG });
  const result = project.run('image-check.mjs');
  assert.equal(result.status, 1);
  assert.match(result.output, /docs\/features\/lamp\.png: 300,001 bytes, past the cap of 300,000/);
});

test('an older image past the cap passes until a commit changes it', () => {
  project = new Project().commit({ 'docs/features/lamp.png': BIG }).stage({ 'docs/features/lamp.md': '# Lamp\n' });
  assert.equal(project.run('image-check.mjs').status, 0);
  project.stage({ 'docs/features/lamp.png': `${BIG}y` });
  assert.equal(project.run('image-check.mjs').status, 1);
});

test('a rename that keeps every byte passes', () => {
  project = new Project().commit({ 'docs/features/lamp.png': BIG });
  project.git('mv', 'docs/features/lamp.png', 'docs/features/lamp-lit.png');
  assert.equal(project.run('image-check.mjs').status, 0);
});

test('the cap is the project setting', () => {
  project = new Project({ imageCapKb: 400 }).commit({}).stage({ 'docs/features/lamp.png': BIG });
  assert.equal(project.run('image-check.mjs').status, 0);
});

test('a reference picture passes in a private repository, and refuses in a public one or with no visibility', () => {
  project = new Project({ visibility: 'private' }).commit({}).stage({ 'docs/design/signs/reference-stop.png': SMALL });
  assert.equal(project.run('image-check.mjs').status, 0);
  project.remove();
  project = new Project({ visibility: 'public' }).commit({}).stage({ 'docs/design/signs/reference-stop.png': SMALL });
  assert.equal(project.run('image-check.mjs').status, 1);
  project.remove();
  project = new Project().commit({}).stage({ 'docs/design/signs/reference-stop.png': SMALL });
  const result = project.run('image-check.mjs');
  assert.equal(result.status, 1);
  assert.match(result.output, /reference-stop\.png: a reference picture/);
});

test('a page that shows three reference pictures refuses, and two, a link to a third and one shown twice pass', () => {
  const pictures = {
    'docs/design/signs/reference-a.png': SMALL,
    'docs/design/signs/reference-b.png': SMALL,
    'docs/design/signs/reference-c.png': SMALL,
  };
  project = new Project({ visibility: 'private' }).commit(pictures).stage({
    'docs/design/signs/stop.md': '# Stop\n\n![A](reference-a.png) ![B](reference-b.png) ![C](reference-c.png)\n',
  });
  const refused = project.run('image-check.mjs');
  assert.equal(refused.status, 1);
  assert.match(refused.output, /shows 3 reference pictures/);
  project.stage({
    'docs/design/signs/stop.md': '# Stop\n\n![A](reference-a.png) ![B](reference-b.png) [C](reference-c.png) ![A again](reference-a.png)\n',
  });
  assert.equal(project.run('image-check.mjs').status, 0);
});

test('a page is held to its reference pictures only when a commit stages it, and a commit of code reads no page', () => {
  const crowded = {
    'docs/design/signs/reference-a.png': SMALL,
    'docs/design/signs/reference-b.png': SMALL,
    'docs/design/signs/reference-c.png': SMALL,
    'docs/design/signs/stop.md': '# Stop\n\n![A](reference-a.png) ![B](reference-b.png) ![C](reference-c.png)\n',
  };
  project = new Project({ visibility: 'private' }).commit(crowded).stage({ 'docs/design/signs/yield.md': '# Yield\n' });
  assert.equal(project.run('image-check.mjs').status, 0);
  project.stage({ 'src/sign.ts': 'export const sign = 1;\n' });
  assert.equal(project.run('image-check.mjs').status, 0);
});

test('a commit that touches no image and not coentrify.json leaves an older reference picture be, and one that touches an image reads the tree', () => {
  project = new Project({ visibility: 'public' }).commit({ 'docs/design/signs/reference-a.png': SMALL }).stage({ 'docs/design/signs/stop.md': '# Stop\n' });
  assert.equal(project.run('image-check.mjs').status, 0);
  project.stage({ 'docs/design/signs/stop.png': SMALL });
  const refused = project.run('image-check.mjs');
  assert.equal(refused.status, 1);
  assert.match(refused.output, /reference-a\.png: a reference picture/);
});
