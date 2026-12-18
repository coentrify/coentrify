#!/usr/bin/env node
// The World Graph: compiles one part of a game's design, a module or a feature, into a graph a thought walk queries,
// so what the part holds is read by code and never guessed by a model (The Thought Walk). A whole design walks as
// text, since a small part compiles and reviews reliably and a person can own its graph.
//
// usage: world-graph.mjs --design <file> [--design <file>...] --model <command> [--review-model <command>]
//        --out <file>
//
// A model compiles the design once into nodes: places, things, the HUD and anything else the player can perceive,
// each with what the player perceives of it, the place it stands at, the places it leads to, whether it is at hand
// anywhere and from where, the values it holds that can change, such as a clock's time, the rules of what happens
// when the player acts on it, the rules that run on their own as time passes, and a phrase copied from the design
// as its source. A path leads both ways. A hidden node holds what the rules need and the player cannot perceive, such
// as the time of day in a game with no clock on screen, and is never within reach. Code then checks the graph: a
// node whose source does not stand in a line of the design is sent back to the model once for a phrase copied from
// the design, and dropped as made up when it still stands in no line, and a link to no node is dropped. The graph is
// written as JSON, and the check prints what it dropped. A node with no rules is no finding here: a part of the
// design is open only once a player acts on it. Given --review-model, a stronger model reviews the graph once both
// ways, every fact of the design in the graph and nothing in the graph the design does not state, and replies the
// corrected graph, which goes through the same check, and the compile prints what the review changed.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { isEntryPoint } from './docs-checks.mjs';
import { Exit } from './exit.mjs';

const USAGE = 'usage: world-graph.mjs --design <file> [--design <file>...] --model <command> [--review-model <command>] --out <file>';

export const prompt = (design) =>
  `Compile the game design below into a graph of everything a player can perceive or act on. Use only what the design states, and leave out anything it does not state. Reply with JSON alone, in this shape:
{"start": "<the id of the place the player starts in>",
 "nodes": [{"id": "<a short id>", "name": "<a short name, such as the beach>",
   "is": "<what the player sees or reads of it, in one or two sentences, never how the design introduces it, and the text it shows word for word, such as the words on a card or a sign, naming the thing when the text alone does not, a part that changes written as {name} of the value in state that holds it, such as The held item: {held}>",
   "at": "<the id of the place it stands at, or null for a place and for a thing at hand anywhere>",
   "leads": ["<for a place, the id of a place the player can go to from it>"],
   "anywhere": <true if it is always on screen or at hand, such as a HUD or a phone, else false>,
   "hidden": <true for a node that holds what the rules need and the player cannot perceive, such as the time of day when nothing on screen shows it, else false>,
   "from": "<for a node at hand anywhere, the id of the place where it first comes to hand, or null from the start>",
   "state": {"<a value the design gives it that can change, such as time or planks held>": "<its value at the start>"},
   "each": ["<a rule from the design that runs on its own as time passes, such as a clock that advances>"],
   "does": ["<every rule the design gives for acting on it, such as what using it makes and how long that takes; rules go here, never in is>"],
   "source": "<a phrase of at most 12 words copied word for word from the design, where this node comes from>"}]}

The design:
${design}`;

const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const words = (text) => plain(text).split(' ').filter((word) => word.length > 2);
const SOURCED = 0.8;

// A small model copies a phrase loosely, so a source stands in the design when one line of the design holds most of
// its words, and a phrase of no line is made up.
export function sourced(source, design) {
  const wanted = [...new Set(words(source))];
  return wanted.length > 0 && design.split('\n').some((line) => {
    const held = new Set(words(line));
    return wanted.filter((word) => held.has(word)).length >= SOURCED * wanted.length;
  });
}
const strings = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item.trim() !== '') : []);

// Reads the JSON of a reply, from its first brace to its last, so a fence or a word around it does no harm.
export function parse(reply) {
  const start = reply.indexOf('{');
  const end = reply.lastIndexOf('}');
  if (start === -1 || end <= start) {
    return undefined;
  }
  try {
    return JSON.parse(reply.slice(start, end + 1));
  } catch {
    return undefined;
  }
}

// Asks a stronger model to review a compiled graph both ways and reply the corrected graph.
export const review = (graph, design) =>
  `Below are a game design and a graph compiled from it. Review the graph both ways. Every fact of the design that a player could perceive or act on stands in the graph: each place, thing and part of the HUD, each path, each value with its value at the start, such as an empty held item, each rule, each ongoing rule, and each hidden value the rules need, such as the time of day when nothing on screen shows it. The text a thing shows, such as the words on a card or a sign, stands word for word in what the node is, never in its rules, and a part of it that changes stands as {name} of the value in state that holds it, such as {planks}. And the graph holds nothing the design does not state. Reply with the corrected graph as JSON alone, in the same shape, each node's source a phrase copied word for word from the design.

The design:
${design}

The graph:
${JSON.stringify(graph, null, 1)}`;

// What a review changed: the nodes added and removed, and the values and rules each kept node gained or lost.
export function compare(before, after) {
  const ids = (graph) => new Set(graph.nodes.map((node) => node.id));
  const [old, next] = [ids(before), ids(after)];
  const changes = [...next].filter((id) => !old.has(id)).map((id) => `added ${id}`);
  changes.push(...[...old].filter((id) => !next.has(id)).map((id) => `removed ${id}`));
  for (const node of after.nodes.filter((each) => old.has(each.id))) {
    const was = before.nodes.find((each) => each.id === node.id);
    const keys = (state) => Object.entries(state).map(([name, value]) => `${name} = ${value}`);
    const gained = [...keys(node.state).filter((item) => !keys(was.state).includes(item)), ...[...node.does, ...node.each].filter((rule) => ![...was.does, ...was.each].includes(rule))];
    const lost = [...keys(was.state).filter((item) => !keys(node.state).includes(item)), ...[...was.does, ...was.each].filter((rule) => ![...node.does, ...node.each].includes(rule))];
    changes.push(...gained.map((item) => `${node.id} gained ${item}`), ...lost.map((item) => `${node.id} lost ${item}`));
  }
  return changes;
}

// Asks the model once more for a source copied from the design, for each node whose source stands in no line.
export const repair = (nodes, design) =>
  `The source of each node below is not in the game design. For each node, copy a phrase of at most 12 words word for word from one line of the design, where the node comes from, or reply none for a node the design does not hold. Reply with JSON alone, in this shape:
[{"id": "<the node's id>", "source": "<the phrase, or none>"}]

The nodes:
${nodes.map((node) => `- ${node.id}: ${node.name}. ${node.is ?? ''}`).join('\n')}

The design:
${design}`;

// Puts the sources of a repair reply on the nodes they name.
export function resourced(raw, reply) {
  const start = reply.indexOf('[');
  const end = reply.lastIndexOf(']');
  let fixes = [];
  try {
    fixes = start === -1 || end <= start ? [] : JSON.parse(reply.slice(start, end + 1));
  } catch {
    fixes = [];
  }
  const sources = new Map((Array.isArray(fixes) ? fixes : []).filter((fix) => typeof fix?.id === 'string' && typeof fix.source === 'string').map((fix) => [fix.id, fix.source]));
  return { ...raw, nodes: raw.nodes.map((node) => (sources.has(node?.id) ? { ...node, source: sources.get(node.id) } : node)) };
}

const values = (state) =>
  Object.fromEntries(
    Object.entries(state !== null && typeof state === 'object' && !Array.isArray(state) ? state : {})
      .filter(([, value]) => ['string', 'number', 'boolean'].includes(typeof value))
      .map(([name, value]) => [name, String(value)]),
  );

// Checks a compiled graph against its design: drops each node whose source is not in the design and each link
// to no node. Returns the graph kept and what was dropped.
export function check(raw, design) {
  const dropped = [];
  const nodes = [];
  for (const node of Array.isArray(raw?.nodes) ? raw.nodes : []) {
    if (typeof node?.id !== 'string' || typeof node.name !== 'string' || (typeof node.is !== 'string' && node.hidden !== true)) {
      dropped.push({ id: node?.id ?? null, reason: 'no id, name or perception' });
    } else if (typeof node.source !== 'string' || !sourced(node.source, design)) {
      dropped.push({ id: node.id, reason: `its source is not in the design: ${node.source ?? 'none'}` });
    } else if (nodes.some((kept) => kept.id === node.id)) {
      dropped.push({ id: node.id, reason: 'a second node of the same id' });
    } else {
      nodes.push({
        id: node.id,
        name: node.name,
        is: typeof node.is === 'string' ? node.is : '',
        at: typeof node.at === 'string' ? node.at : null,
        leads: strings(node.leads),
        anywhere: node.anywhere === true,
        hidden: node.hidden === true,
        from: typeof node.from === 'string' ? node.from : null,
        state: values(node.state),
        each: strings(node.each),
        does: strings(node.does),
        source: node.source,
      });
    }
  }
  const ids = new Set(nodes.map((node) => node.id));
  for (const node of nodes) {
    for (const id of node.leads.filter((linked) => !ids.has(linked))) {
      dropped.push({ id: `${node.id}.leads.${id}`, reason: 'a link to no node' });
    }
    node.leads = node.leads.filter((linked) => ids.has(linked));
    for (const field of ['at', 'from']) {
      if (node[field] !== null && !ids.has(node[field])) {
        dropped.push({ id: `${node.id}.${field}.${node[field]}`, reason: 'a link to no node' });
        node[field] = null;
      }
    }
  }
  for (const node of nodes) {
    for (const id of node.leads) {
      const other = nodes.find((each) => each.id === id);
      if (!other.leads.includes(node.id)) {
        other.leads.push(node.id);
      }
    }
  }
  const start = ids.has(raw?.start) ? raw.start : null;
  return { graph: { start, nodes }, dropped };
}

// The nodes within the player's reach in a place: the place, what stands at it, and what stands at a thing there,
// such as an axe on a stump, where it leads, and each node at hand anywhere once the player has been where it comes
// to hand.
export function reach(graph, place, visited) {
  const byId = new Map(graph.nodes.map((node) => [node.id, node]));
  const here = byId.get(place);
  const standing = [place];
  for (let index = 0; index < standing.length; index += 1) {
    standing.push(...graph.nodes.filter((node) => node.at === standing[index] && !node.hidden && !standing.includes(node.id)).map((node) => node.id));
  }
  const ids = [...standing, ...(here?.leads ?? [])];
  for (const node of graph.nodes) {
    if (node.anywhere && (node.from === null || visited.includes(node.from))) {
      ids.push(node.id);
    }
  }
  return [...new Set(ids)].map((id) => byId.get(id)).filter((node) => node !== undefined && !node.hidden);
}

// The values every node holds at the start, by node id.
export function initial(graph) {
  return Object.fromEntries(graph.nodes.map((node) => [node.id, { ...(node.state ?? {}) }]));
}

// What the player perceives on looking at a node: its perception, with each {name} in it read from the value it
// names, the other values it holds now, the names of what stands at it and of the places its paths lead to.
export function look(graph, node, now = initial(graph)) {
  const name = (id) => graph.nodes.find((other) => other.id === id)?.name;
  const values = now[node.id] ?? {};
  const shows = node.is.replace(/\{([^{}]+)\}/g, (whole, key) => (Object.hasOwn(values, key.trim()) ? String(values[key.trim()]) : whole));
  const held = Object.entries(values)
    .filter(([key]) => !node.is.includes(`{${key}}`))
    .map(([key, value]) => `${key}: ${value}`);
  const shown = graph.nodes.filter((other) => other.at === node.id && !other.hidden).map((other) => other.name);
  const paths = node.leads.map(name).filter(Boolean);
  return `${shows}${held.length === 0 ? '' : ` ${held.join(', ')}.`}${shown.length === 0 ? '' : ` You see ${shown.join(', ')}.`}${paths.length === 0 ? '' : ` Paths lead to ${paths.join(', ')}.`}`;
}

// Applies the lines SET: <node id>.<name> = <value> of a reply to the values, each only where the node already holds
// the value, so a rule changes what the design gives and never adds a thing. Returns the values and the changes.
export function apply(now, reply) {
  const next = Object.fromEntries(Object.entries(now).map(([id, held]) => [id, { ...held }]));
  const changes = [];
  for (const line of reply.split('\n')) {
    const match = line.trim().match(/^\W*SET\W*:\s*([\w-]+)\.([^=]+?)\s*=\s*(.+)$/i);
    if (match !== null && next[match[1]] !== undefined && Object.hasOwn(next[match[1]], match[2].trim())) {
      next[match[1]][match[2].trim()] = match[3].trim();
      changes.push(`${match[1]}.${match[2].trim()} = ${match[3].trim()}`);
    }
  }
  return { now: next, changes };
}

function refuse(message, code) {
  console.error(`world-graph: ${message}`);
  throw new Exit(code);
}

if (isEntryPoint(import.meta.url)) {
  const args = process.argv.slice(2);
  const values = { design: [] };
  for (let index = 0; index < args.length; index += 2) {
    const [flag, value] = [args[index], args[index + 1]];
    if (value === undefined || !['--design', '--model', '--review-model', '--out'].includes(flag)) {
      refuse(USAGE, 2);
    }
    if (flag === '--design') {
      values.design.push(value);
    } else {
      values[flag.slice(2)] = value;
    }
  }
  if (values.design.length === 0 || values.model === undefined || values.out === undefined) {
    refuse(USAGE, 2);
  }
  const missing = values.design.find((path) => !existsSync(path));
  if (missing !== undefined) {
    refuse(`${missing} is no file. ${USAGE}`, 2);
  }
  const design = values.design.map((path) => readFileSync(path, 'utf8')).join('\n\n');
  const model = (command, input) => {
    const result = spawnSync(command, { shell: true, input, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    if (result.status !== 0) {
      refuse(`the model command failed: ${command}\n${result.stderr}`, 1);
    }
    return result.stdout;
  };
  // A reply read into a graph: its nodes with no source in the design sent back once, then the check.
  const graphed = (command, reply) => {
    const raw = parse(reply);
    if (raw === undefined) {
      return undefined;
    }
    const unsourced = (Array.isArray(raw.nodes) ? raw.nodes : []).filter((node) => typeof node?.id === 'string' && (typeof node.source !== 'string' || !sourced(node.source, design)));
    return check(unsourced.length === 0 ? raw : resourced(raw, model(command, repair(unsourced, design))), design);
  };
  const first = model(values.model, prompt(design));
  let compiled = graphed(values.model, first);
  if (compiled === undefined) {
    refuse(`the model gave no graph as JSON:\n${first.slice(0, 500)}`, 1);
  }
  let reviewed = [];
  if (values['review-model'] !== undefined) {
    const corrected = graphed(values['review-model'], model(values['review-model'], review(compiled.graph, design)));
    if (corrected === undefined || corrected.graph.start === null) {
      reviewed = ['the review gave no graph with a start, and the compile stands'];
    } else {
      reviewed = compare(compiled.graph, corrected.graph);
      compiled = { graph: corrected.graph, dropped: [...compiled.dropped, ...corrected.dropped] };
    }
  }
  const { graph, dropped } = compiled;
  if (graph.start === null) {
    refuse(`the graph names no place to start in that it holds. Compile it again, or name its start by hand in the JSON.`, 1);
  }
  writeFileSync(values.out, `${JSON.stringify(graph, null, 2)}\n`);
  console.log(`world-graph: ${graph.nodes.length} nodes, starting at ${graph.start}. The graph is ${values.out}.`);
  for (const { id, reason } of dropped) {
    console.log(`dropped ${id}: ${reason}`);
  }
  for (const change of reviewed) {
    console.log(`review: ${change}`);
  }
}
