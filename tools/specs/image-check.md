# Image Check

A spec for a check that holds the size cap on the images a project tracks in its docs ([Docs Folder Structure](../../standards/docs/docs-folder-structure.md#images)).

## Where It Runs

- In the pre-commit hook, beside the hygiene checks, on every commit.
- It reads only the images a commit adds or changes, so an older image passes until a commit changes it. A check of the whole tree would fail at once in a project with older images.
- It refuses with a message that names the image, its size and the cap.

## What It Does

- It reads every image file under the docs that a commit adds or changes, at its staged size.
- The cap is the project's, 300 KB by default, counted as 300,000 bytes.
- An image past the cap refuses.

## The Check

- An added image past the cap refuses, naming the image, its size and the cap.
- An older image past the cap passes until a commit changes it.
- A rename that keeps every byte passes.
