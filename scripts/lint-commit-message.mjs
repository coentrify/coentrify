import { readFileSync } from 'node:fs';
import { attributedLine, messageLines } from '../tools/scripts/attribution-check.mjs';
import { Exit } from '../tools/scripts/exit.mjs';

const TYPES = ['feat', 'fix', 'chore', 'docs', 'refactor', 'revert'];
const SUBJECT = new RegExp(`^(${TYPES.join('|')})(\\([^()]+\\))?: [a-z]`);
const MERGE_SUBJECT = /^Merge /;
const FORMAT = `type(scope): description, with a type from ${TYPES.join(', ')}, and a description that starts with a lowercase letter`;
const STANDARD = 'Commits';
const ATTRIBUTION_RULE = 'No Attribution in Commits';

function fail(message) {
  console.error(`commit: ${message}`);
  throw new Exit(1);
}

const [file] = process.argv.slice(2);
if (file === undefined) {
  fail('name the file that holds the message');
}

const message = messageLines(readFileSync(file, 'utf8'));
const subject = message.find((line) => line.trim() !== '');
if (subject === undefined) {
  fail('the message is empty');
}
if (!MERGE_SUBJECT.test(subject) && !SUBJECT.test(subject)) {
  fail(`"${subject}" is not a conventional commit. Write ${FORMAT} (${STANDARD}).`);
}

// A line that opens with attribution, after marks such as an emoji, a bullet or an underscore.
const attributed = attributedLine(message);
if (attributed !== undefined) {
  fail(`"${attributed.trim()}" is attribution. A commit message holds only the message (${ATTRIBUTION_RULE}).`);
}
