#!/usr/bin/env node
// The Image Check: holds the size cap on the images a project tracks in its docs, and keeps reference
// pictures out of a repository that is not private.
//
// usage: image-check.mjs
//
// Run from the root of the project, as a step of the pre-commit hook. The docs folder, the cap and the
// visibility come from coentrify.json: folders.docs, imageCapKb, 300 by default and counted as 1,000 bytes a
// KB, and visibility, public when it is left out.
//
// It refuses an image under the docs that a commit adds or changes past the cap, read at its staged size, so
// an older image passes until a commit changes it, and a rename that keeps every byte passes. On a commit that
// touches an image under the docs or coentrify.json, it refuses every tracked reference picture over the whole
// tree, an image whose file name opens with reference-, while the visibility is not private. It refuses a page
// the commit adds or changes that shows more than two reference pictures, since only a staged page changes its
// count. A link to a picture
// shows none, and a picture shown twice on a page counts once.
import { posix } from 'node:path';
import { finish, git, isDocsPage, project, proseLines, stagedChanges, stagedPaths, stagedText } from './docs-checks.mjs';

const NAME = 'images';
const IMAGE = /\.(png|jpe?g|gif|webp|avif|svg|bmp|tiff?)$/i;
const REFERENCE = 'reference-';
const BYTES_PER_KB = 1000;
const MAX_REFERENCES_ON_A_PAGE = 2;
const EMBED = /!\[[^\]]*\]\(([^)\s]+)[^)]*\)|<img\b[^>]*\bsrc="([^"]+)"/g;

function isUnder(path, docs) {
  return path.startsWith(`${docs}/`);
}

const PROJECT_FILE = 'coentrify.json';
const { docs, visibility, imageCapKb } = project();
const cap = imageCapKb * BYTES_PER_KB;
const problems = [];
const touched = stagedPaths();
const touchesImage = touched.some((path) => path === PROJECT_FILE || (isUnder(path, docs) && IMAGE.test(path)));
const changed = stagedChanges();

for (const { path } of changed) {
  if (!isUnder(path, docs) || !IMAGE.test(path)) {
    continue;
  }
  const size = Number(git(['cat-file', '-s', `:${path}`]).trim());
  if (size > cap) {
    problems.push(`${path}: ${size.toLocaleString('en-US')} bytes, past the cap of ${cap.toLocaleString('en-US')}. Save it at the size a page shows it and compress it, or split a technical drawing into a file per view (Docs Folder Structure, Images)`);
  }
}

if (touchesImage && visibility !== 'private') {
  const tracked = git(['ls-files', '--', docs]).split('\n').filter(Boolean);
  for (const path of tracked.filter((file) => IMAGE.test(file) && posix.basename(file).startsWith(REFERENCE))) {
    problems.push(`${path}: a reference picture in a repository whose visibility is ${visibility}. Keep it out of the repository, or set visibility to private in coentrify.json where the repository is (Asset Layers: Parts And Stand-Ins)`);
  }
}
for (const page of changed.map(({ path }) => path).filter((file) => isDocsPage(file, docs))) {
  const shown = new Set();
  for (const [, line] of proseLines(stagedText(page))) {
    for (const match of line.matchAll(EMBED)) {
      const target = match[1] ?? match[2];
      if (posix.basename(target).startsWith(REFERENCE)) {
        shown.add(target);
      }
    }
  }
  if (shown.size > MAX_REFERENCES_ON_A_PAGE) {
    problems.push(`${page}: shows ${shown.size} reference pictures, past the ${MAX_REFERENCES_ON_A_PAGE} a page shows at most. Keep the two the part is judged against (Asset Layers: Parts And Stand-Ins)`);
  }
}

finish(NAME, problems);
