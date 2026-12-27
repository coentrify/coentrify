# Part Tree Check

The base script that refuses a part tree with a branch that stops before its base, and its spec ([Take It Apart Down To The Base](../../standards/behavior/take-it-apart-down-to-the-base.md)).

## Parts

- The Base Script - where a project runs it
- The Tree - how a part and its end are written
- What It Does - what refuses
- The Check - the cases

## The Base Script

- `tools/scripts/part-tree-check.mjs` in the installed package runs as a step of the pre-commit hook: `node node_modules/coentrify/src/tools/scripts/part-tree-check.mjs`. An update brings every change to the script.
- `part-tree-check.mjs <page>...` reads pages by hand, and prints how deep each tree goes and where the work starts.
- A project that needs a check of its own marks `part-tree-check` as `customized` under `checks` in `coentrify.json`. An update then reports each change to the base script.
- The cases under The Check run against the base script in coentrify's own tests.

## The Tree

A tree is the nested list under a heading `Part Tree`, at any level below the title.

```
### Part Tree

- Clock
  - Case - stands: [Oak](../../design/oak.md)
  - Dial
    - Enamel - base: FEAT-12
    - Numerals
      - Lettering - open: does the town write in one hand or in two?
```

## What It Does

- A part with no part under it refuses unless its line closes with an end, and the refusal asks what the part is made of.
- `stands:` needs a link to a page or a file that exists, or to an address on the web.
- `base:` needs a ticket's id, or a link that holds.
- `open:` needs a question that ends in "?".
- A Part Tree heading with no list under it refuses.
- At a commit, the check reads the docs pages the commit adds or changes. The records and the archive are left out.
- The check cannot tell whether what a line names as a base has parts after all. Whoever judges the tree asks that.

## The Check

- A tree whose branches end at a thing that stands, a base and an open question passes.
- Enamel with its end taken away refuses with its line, and no other part is named.
- `local:`, "a small part" and a word in brackets are no end.
- `stands:` with no link or a dead one, `base: soon` and an open point that is no question refuse.
- An empty tree refuses, and a page without the heading passes.
- A broken tree in the archive, in the records or on a page the commit leaves alone passes.
- A page read by hand prints its parts, its layers, its bases with the deepest first and its open questions, and a missing page refuses with exit 2.
