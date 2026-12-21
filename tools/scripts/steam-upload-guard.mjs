#!/usr/bin/env node
// The Steam Upload Guard: checks steam.json before an upload, and prints what the upload sends to Steam.
//
// usage: steam-upload-guard.mjs <git ref>
//
// Run by the upload job of a game's pipeline, before steamcmd, from the root of the repository. It refuses a
// missing or broken steam.json, an app ID or a depot ID that is no whole number above zero, a depot ID used
// twice or equal to the app ID, and a git ref, a branch or a tag, that branches leaves out, since a work branch never
// uploads. A key of branches that ends in *, such as v*, matches every ref it opens, such as a version's tag.
// It prints one line of JSON: the app, the depots and setLive, the Steam branch the upload sets live. A git
// branch mapped to Steam's default branch prints an empty setLive, since Steamworks sets the default branch live
// by hand alone, and a note on standard error says so (Steam Release Branches).
import { isSteamId, readSteamConfig, STEAM_FILE } from './steam-config.mjs';
import { Exit } from './exit.mjs';

const DEFAULT_BRANCH = 'default';
const WILDCARD = '*';

// The Steam branch steam.json maps a git ref to: its own key first, then the longest key ending in * it opens with.
function steamBranchOf(branches, ref) {
  if (branches === null || typeof branches !== 'object') {
    return undefined;
  }
  if (Object.hasOwn(branches, ref)) {
    return branches[ref];
  }
  const prefixes = Object.keys(branches).filter((key) => key.endsWith(WILDCARD) && ref.startsWith(key.slice(0, -1)));
  prefixes.sort((a, b) => b.length - a.length);
  return prefixes.length > 0 ? branches[prefixes[0]] : undefined;
}

const [branch] = process.argv.slice(2);
if (branch === undefined || branch === '') {
  console.error('steam-upload-guard: name the git ref, a branch or a tag, the build comes from');
  throw new Exit(2);
}
const { config, problem } = readSteamConfig();
if (problem !== undefined) {
  console.error(`steam-upload-guard: ${problem}`);
  throw new Exit(1);
}
const problems = [];
if (!isSteamId(config.app)) {
  problems.push(`app is ${JSON.stringify(config.app)}. Set it to the app ID Steamworks shows (Steam Depots)`);
}
const depots = config.depots;
if (depots === null || typeof depots !== 'object' || Array.isArray(depots) || Object.keys(depots).length === 0) {
  problems.push(`depots is ${JSON.stringify(depots)}. Name a depot ID per platform, such as { "windows": 1234561 } (Steam Depots)`);
} else {
  const seen = new Map();
  for (const [platform, id] of Object.entries(depots)) {
    if (!isSteamId(id)) {
      problems.push(`the ${platform} depot is ${JSON.stringify(id)}. Set it to the depot ID Steamworks shows (Steam Depots)`);
      continue;
    }
    if (id === config.app) {
      problems.push(`the ${platform} depot is the app ID ${id}. A depot takes an ID of its own (Steam Depots)`);
    }
    if (seen.has(id)) {
      problems.push(`the ${platform} depot repeats ${id}, the ${seen.get(id)} depot's ID. Each platform takes a depot of its own (Steam Depots)`);
    }
    seen.set(id, platform);
  }
}
const steamBranch = steamBranchOf(config.branches, branch);
if (typeof steamBranch !== 'string' || steamBranch === '') {
  problems.push(`git ref ${branch} has no Steam branch in branches. A work branch never uploads: build from a branch the flavor names, or map this one in ${STEAM_FILE} (Steam Release Branches)`);
}
if (problems.length > 0) {
  for (const line of problems) {
    console.error(`steam-upload-guard: ${line}`);
  }
  throw new Exit(1);
}
const setLive = steamBranch === DEFAULT_BRANCH ? '' : steamBranch;
if (setLive === '') {
  console.error('steam-upload-guard: the build goes to the default branch unset. The director sets it live in Steamworks (Steam Release Branches)');
}
console.log(JSON.stringify({ app: config.app, depots, setLive }));
