import { readFileSync } from 'node:fs';
import { Exit } from './exit.mjs';

const REFUSED = 2;
let cachedInput;

// Reads the hook's standard input once per process, so several hooks in one process share the same JSON.
export function hookInput() {
  if (cachedInput === undefined) {
    cachedInput = process.env.COENTRIFY_HOOK_INPUT ?? readFileSync(0, 'utf8');
  }
  return cachedInput;
}

// Runs a hook on the input Claude Code hands it. A hook that breaks down ends with an exit code nobody sees and lets
// everything pass, so its error is caught here: a gate refuses where the call is one it guards, and any other hook
// tells the user in one line and lets the turn go on.
export function asHook(name, run, guards = () => false) {
  let payload = {};
  try {
    payload = JSON.parse(hookInput() || '{}');
    run(payload);
  } catch (error) {
    if (error instanceof Exit) {
      throw error;
    }
    const told = `${name} broke down and checked nothing: ${error?.message ?? error}`;
    if (guards(payload)) {
      console.error(`Refused: ${told}. Mend the hook, or file it with coentrify, then run the command again.`);
      throw new Exit(REFUSED);
    }
    console.log(JSON.stringify({ systemMessage: `${told}. File it with coentrify, since nothing holds this check until then.` }));
  }
}
