# Overview

The three.js standards: what holds for three.js alone, such as the renderer a project starts with, the shaders built before play and the release its code is written for. The gamedev standards stay engine-neutral and link here for the how. What holds for any game in a browser stands in the [browser games standards](../browser-games/overview.md).

No project has run on these standards yet. Each rests on the official documentation and on test runs in Chromium, so what a first project finds out changes them ([Always Make No Mistakes](../behavior/always-make-no-mistakes.md)).

- [The Three.js Renderer Is Chosen First](the-threejs-renderer-is-chosen-first.md) - WebGL or WebGPU is settled before the first custom shader, since neither runs the other's shaders and effects
- [Three.js Compiles For What It Draws Into](threejs-compiles-for-what-it-draws-into.md) - for a game drawn with `WebGLRenderer`: shaders are built before play with the same target, lights and shadows as play, and a count shows that none came after
- [Three.js Is Read At Its Release](threejs-is-read-at-its-release.md) - code is written from the pinned release's own source and migration guide, never from memory
