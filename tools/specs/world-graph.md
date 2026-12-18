# World Graph

The base script that compiles one part of a game's design, a module or a feature, into a graph a thought walk queries, and its spec ([The Thought Walk](../../standards/tests/the-thought-walk.md)). What the world holds is read by code, and a model only compiles the graph once and plays the rules of a thing the player acts on.

## Parts

- The Base Script - where a project runs it
- The Graph - generic nodes with a place, paths, values and rules
- The Source Check - a node made up is dropped
- The Review - a stronger model checks the graph once, both ways
- The Walk On A Graph - looks and moves read by code
- The Check - the cases

## The Base Script

- `tools/scripts/world-graph.mjs` in the installed package runs as `node node_modules/coentrify/src/tools/scripts/world-graph.mjs --design <file> --model <command> --out <graph.json>`, with `--design` once per file of the part.
- A part is a module or a feature, never a whole game: a small part compiles and reviews reliably, and a person can own its graph. A whole design walks as text.
- A model is a shell command that reads its prompt on standard input and prints its reply, as for the Thought Walk.
- `--review-model <command>` reviews the compiled graph once with a stronger model.
- The graph is a JSON file a person can read and correct by hand before a walk.
- Another stack builds the compiler from this spec, and a project that needs one of its own marks `world-graph` as `customized` under `checks` in `coentrify.json`.
- The cases under The Check run against the base script in coentrify's own tests, with a fake model.

## The Graph

- A graph names the place the player starts at, and holds nodes.
- A node is anything the player can perceive or act on: a place, a thing, a part of the HUD.
- A node holds its id, its name, what the player sees or reads of it, the text it shows word for word included, a part that changes written as `{name}` of the value that holds it, the place it stands at, the places it leads to, whether it is at hand anywhere and from which place, its values, its rules, its ongoing rules, and its source.
- A value is what the design gives a node that can change, such as a clock's time or the planks held, with its value at the start.
- An ongoing rule runs on its own as time passes, such as a clock that advances.
- A hidden node holds what the rules need and the player cannot perceive, such as the time of day in a game with no clock on screen.
- A path leads both ways.
- The graph stays generic, nodes with properties, never a catalog of the parts of a game.

## The Source Check

- A node's source is a phrase from the design, and it stands in the design when one line of the design holds four of its five words or more.
- A node whose source stands in no line is sent back to the model once for a phrase copied from the design, and dropped as made up when its source still stands in no line.
- A hidden node may leave its perception empty, and a node the player can perceive with no perception is dropped.
- A link to no node is dropped.
- The compiler prints each dropped node and link.
- A reply with no JSON, or a graph whose start is none of its nodes, stops with exit 1.

## The Review

- The review model checks the graph both ways: every fact of the design a player could perceive or act on stands in the graph, a value's start value and a hidden value included, and the graph holds nothing the design does not state.
- The review replies the corrected graph, which goes through the same source check and repair.
- The compile prints what the review changed: the nodes added and removed, and the values and rules each node gained or lost.
- A review with no graph, or one with no start, leaves the compile standing.
- A node with no rules is no finding at compile time, since a part of the design is open only once a player acts on it.

## The Walk On A Graph

- The Thought Walk takes `--world <graph.json>` in place of `--design`.
- The start of the game is the start place's perception and what stands at it, and the names of what is on screen and at hand.
- Within reach are the place, what stands at it and what stands at a thing there, such as an axe on a stump, the places it leads to, and each node at hand anywhere once the player has been where it comes to hand, and never a hidden node.
- A model routes each action to a node within reach, or to none, and names it a look, a move or a use.
- A look and a move are read from the graph by code, a look shows the values the node holds now and names the places its paths lead to.
- A move toward a node the place has no path to is a look, and the player stays where it stands.
- An action on nothing within reach finds nothing, and the answer names the place the player stands at, as a screen always shows it.
- A use is played by a model from that node, its rules and the values within reach, and a use of a node with no rules leaves a part of the design open.
- Code holds the values, and a change a model names applies only to a value the graph holds, so a rule never adds a thing.
- After every step, a model judges how long the action takes in the game and runs the ongoing rules for that long.
- A graph corrected by hand may leave a field out, and the walk reads it as empty.

## The Check

- The compile and the review ask for the text a thing shows word for word in what the node is, never in its rules, a part that changes as `{name}` of its value.
- A look reads each `{name}` in what a node is from the value it names, and lists only the values the text does not show.
- A compiled graph is written, and a node whose source is not in the design is dropped as made up.
- A node whose source is not in the design is sent back once, and kept when its new source stands in the design.
- A hidden node keeps without a perception, and a shown one without it is dropped.
- A link to no node is dropped, and a path leads both ways.
- A reply with words or a fence around the JSON still compiles.
- A source copied loosely stands in the design, and a phrase of no line does not.
- A reply with no JSON, or a graph with no start among its nodes, stops with exit 1.
- Within reach are the place, what stands at it, where it leads, and what is at hand once its place was visited, never a hidden node, and a look names the paths.
- A thing that stands at a thing within reach is within reach, unless hidden.
- A look shows the values a node holds, and a change applies only to a value the graph holds.
- A review replaces the graph with its corrected one through the same check, and prints what it changed.
- A review with no graph leaves the compile standing.
- A missing argument refuses with exit 2.
- On a world graph, the start and a look are read from the graph, and no model plays the world.
- On a world graph, an action on nothing within reach finds nothing, and names the place the player stands at.
- On a world graph, a move goes where the place leads, and brings in reach what comes to hand there.
- On a world graph, a move toward a thing no path leads to looks at it, and the player stays where it stands.
- On a world graph, a use of a thing with no rules leaves a part of the design open.
- On a world graph, a use of a thing with rules is played from its rules alone, and can end the game.
- On a world graph, a look shows the values a node holds, and the ongoing rules change them after every step.
- On a world graph, a use changes only a value within reach that the graph holds.
- A walk given both a design and a world graph, or a graph with no start, refuses with exit 2.
