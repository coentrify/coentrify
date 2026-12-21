// Reads steam.json, the file that holds a game's Steam IDs, for the Steam Upload Guard and the Steam Store Pack
// Check (Steam Depots).
import { readFileSync } from 'node:fs';

export const STEAM_FILE = 'steam.json';
export const DEFAULT_STORE_PACK = 'steam/store-pack';

// The parsed steam.json in the folder run from, or a problem that names the fix.
export function readSteamConfig() {
  let text;
  try {
    text = readFileSync(STEAM_FILE, 'utf8');
  } catch {
    return { problem: `${STEAM_FILE} is missing. Add it at the root of the repository with app, depots and branches (Steam Depots)` };
  }
  try {
    return { config: JSON.parse(text) };
  } catch (error) {
    return { problem: `${STEAM_FILE} is no valid JSON: ${error.message} (Steam Depots)` };
  }
}

// Whether a value is a Steam ID: a whole number above zero.
export function isSteamId(value) {
  return Number.isInteger(value) && value > 0;
}
