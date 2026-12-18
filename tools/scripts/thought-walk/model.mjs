// A model of the Thought Walk: a shell command that reads its prompt on standard input and prints its reply, such
// as a local model's runner, so any model fits.
import { spawnSync } from 'node:child_process';
import { Exit } from '../exit.mjs';

// Runs a model command with a prompt on standard input, and returns its reply.
export function ask(command, prompt) {
  const result = spawnSync(command, { shell: true, input: prompt, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (result.status !== 0) {
    console.error(`thought-walk: the model command failed: ${command}\n${result.stderr}`);
    throw new Exit(1);
  }
  return result.stdout.trim();
}
