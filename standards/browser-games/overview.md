# Overview

The browser games standards: what holds for a game that runs in a browser, whatever library draws it, such as the press that unlocks sound, the tab that closes and the storage that empties. The gamedev standards stay engine-neutral and link here for the how. What holds for three.js alone stands in the [three.js standards](../threejs/overview.md).

- [Browser Saves](browser-saves.md) - for a game in a browser that keeps progress between sessions: storage the browser may delete whole, a save the player can carry out, and one tab that writes
- [Files Unpack In Memory](files-unpack-in-memory.md) - a picture or a sound is budgeted by the size it unpacks to, never by its file
- [Libraries For A Browser Game](libraries-for-a-browser-game.md) - for a game in a browser that takes outside libraries: known ones for drawing, physics, sound and play between browsers, each with its license, what it adds to the download and what to know first
- [One Press Opens Sound, Mouse And Fullscreen](one-press-opens-sound-mouse-and-fullscreen.md) - each is asked inside a real press, the mouse lock before fullscreen, and every refusal is handled
- [The Canvas Has A Pixel Budget](the-canvas-has-a-pixel-budget.md) - for a game drawn on a canvas: the total of pixels is capped, never the ratio alone, and read from the buffer
- [The Graphics Context Can Be Lost](the-graphics-context-can-be-lost.md) - for a game drawn with WebGL or WebGPU: the game brings its picture back after the browser takes the graphics card away
- [The Player Leaves The Page At Any Moment](the-player-leaves-the-page-at-any-moment.md) - held keys are let go, sound stops, the clock starts afresh and the save is written once the page hides
- [What An Automated Browser Hides](what-an-automated-browser-hides.md) - the presses, the focus and the graphics card that a test's browser grants or lacks, and the switch that shows each
