# Image Check

The base script of a check that holds the size cap on the images a project tracks in its docs, and keeps reference pictures out of a repository that is not private, and its spec ([Docs Folder Structure](../../standards/docs/docs-folder-structure.md#images), [Asset Layers: Parts And Stand-Ins](../../standards/gamedev/asset-layers-parts-and-stand-ins.md#a-real-world-object)).

## The Base Script

- `tools/scripts/image-check.mjs` in the installed package is the check. A project's pre-commit hook runs `node node_modules/coentrify/src/tools/scripts/image-check.mjs`, so an update brings every change to the check.
- A project that needs a check of its own marks `image-check` as `customized` under `checks` in `coentrify.json` and runs its own script. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## Where It Runs

- In the pre-commit hook, beside the hygiene checks, on every commit that stages a file it reads: an image or a page under the docs, or `coentrify.json`. Any other commit ends the check at once.
- The check refuses with a message that names the image or the page, and what it breaks.

## The Cap

- The check reads every image file under the docs that a commit adds or changes, at its staged size.
- The cap is the project's, `imageCapKb` in `coentrify.json`, 300 by default, counted as 300,000 bytes.
- An image past the cap refuses.
- The check reads only what a commit adds or changes, so an older image passes until a commit changes it. A check of the whole tree would fail at once in a project with older images.

## Reference Pictures

- A reference picture is an image whose file name opens with `reference-`.
- The check refuses every tracked reference picture while `visibility` in `coentrify.json` is not `private`, left out included.
- The check refuses a page that shows more than two reference pictures. A link to a picture shows none, and a picture shown twice on a page counts once.
- The check reads the whole tree for reference pictures on a commit that touches an image under the docs or `coentrify.json`, so a project that turns public finds every reference picture at once.
- The check reads only the pages a commit adds or changes for the pictures a page shows, since only a staged page changes its count, so the check costs no time per page of the project.

## The Check

- An added image past the cap refuses, naming the image, its size and the cap.
- An older image past the cap passes until a commit changes it.
- A rename that keeps every byte passes.
- A reference picture passes with `visibility` set to `private`, and refuses with `public` or with no `visibility`.
- A page that shows three reference pictures refuses. A page that shows two, links a third, and shows one of the two twice passes.
- An older page that shows three reference pictures passes on a commit of another page or of code.
- In a public repository, an older reference picture passes on a commit of a page alone, and refuses on a commit that touches an image.
