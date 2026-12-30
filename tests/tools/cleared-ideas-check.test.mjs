// The cases of the Cleared Ideas Check spec, run against the base script.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, test } from 'node:test';
import { Project } from './project.mjs';

const CHECK = 'cleared-ideas-check.mjs';
const DUMP = 'docs/ideas/dump.md';
const TICKET = 'docs/development/tickets/docs-9-clear-the-checkout.md';
const log = (time, date = '2026-10-25') => `[${time}](/records/log/${date}#${time.replace(':', '')})`;

const GUEST = `- A guest can check out, and the cart is kept for a week ${log('12:57')} \`Shop\``;
const POST = `- Gift cards come by post ${log('12:57')} ${log('23:00')} \`Shop\``;
const BADGE = '- Make a badge for the cart that counts its lines `Shop`';
const BELL = '- The door rings a bell `Content`';
const IDEAS = [GUEST, POST, BADGE, BELL];
const dump = (...ideas) => `# The Dump\n\nThe raw ideas of the shop, oldest first.\n\n## Checkout\n\n${ideas.join('\n')}\n`;
const without = (...gone) => dump(...IDEAS.filter((idea) => !gone.includes(idea)));

const CHECKOUT = '[Checkout](/shop/checkout)';
const GUEST_ROW = `| a guest can check out | ${CHECKOUT} | A guest checks out without an account | - |`;
const WEEK_ROW = `| the cart is kept for a week | ${CHECKOUT} | kept for seven days | - |`;
const ticket = (...rows) => `---\nid: DOCS-9\n---\n\n# Clear The Checkout\n\n## Source\n\n- ${log('09:00')}\n\n## Done\n\n### Proof\n\n- ${CHECKOUT}\n\n### Cleared Ideas\n\n| Part | Page | Words On The Page | Replaced By |\n| --- | --- | --- | --- |\n${rows.join('\n')}\n\n### Veto\n\n\`-\`\n`;

let project;
beforeEach(() => {
  project = new Project({ workflow: 'tickets' }).commit({
    [DUMP]: dump(...IDEAS),
    'docs/shop/checkout.md': '# Checkout\n\nWhere a sale ends.\n\n## Guests\n\n- A guest checks out [without an account](/shop/accounts), **always**.\n- The cart is\n  kept for seven days.\n',
    'docs/shop/gift-cards.md': '# Gift Cards\n\n- A gift card arrives by mail.\n',
    'docs/records/log/2026-10-25.md': '# 2026-10-25 - DEV day 6\n\n## 12:57\n\n- A guest can check out, and the cart is kept for a week.\n',
    'docs/development/tickets/feat-7-cart-badge.md': '---\nid: FEAT-7\n---\n\n# Cart Badge\n\nThe cart carries a badge that counts its lines.\n',
  });
});
afterEach(() => project.remove());

const commit = (files) => project.stage(files).run(CHECK);
const clear = (gone, ...rows) => commit({ [DUMP]: without(gone), [TICKET]: ticket(...rows) });
const refuses = ({ status, output }, pattern) => {
  assert.equal(status, 1, output);
  assert.match(output, pattern);
};
const passes = ({ status, output }, pattern = /^/) => {
  assert.equal(status, 0, output);
  assert.match(output, pattern);
};

test('an idea that leaves with no row refuses, with its words and the row to write', () => {
  refuses(commit({ [DUMP]: without(BELL) }), /### Cleared Ideas.*\| Part \| Page \|.*The door rings a bell.*Processing The Ideas: The Rows/s);
  refuses(clear(BELL, GUEST_ROW), /The door rings a bell/);
});

test('ideas that leave with no row are listed by their words alone, and the row to write is said once', () => {
  const { status, output } = commit({ [DUMP]: without(GUEST, BELL) });
  assert.equal(status, 1);
  assert.match(output, /2 problems/);
  assert.match(output, /"A guest can check out, and the cart is kept for a week"/);
  assert.doesNotMatch(output, /records\/log|`Shop`/);
  assert.equal(output.split('| Part | Page |').length, 2);
});

test('an idea whose rows quote their page passes, and the check says how many left', () => {
  const { status, output } = clear(GUEST, GUEST_ROW, WEEK_ROW);
  passes({ status, output }, /1 idea left the dump/);
  assert.doesNotMatch(output, /no row holds/i);
});

test('words that are not on the page refuse, and so do a missing page, no page and a quote of two words', () => {
  refuses(clear(GUEST, WEEK_ROW, `| a guest can check out | ${CHECKOUT} | Everybody checks out as a guest | - |`), /docs-9-clear-the-checkout\.md:\d+: .*does not hold "Everybody checks out as a guest"/);
  refuses(clear(GUEST, WEEK_ROW, '| a guest can check out | [Till](/shop/till) | A guest checks out without an account | - |'), /no page at \/shop\/till/);
  refuses(clear(GUEST, WEEK_ROW, '| a guest can check out | Checkout | A guest checks out without an account | - |'), /links no page/);
  refuses(clear(GUEST, WEEK_ROW, `| a guest can check out | ${CHECKOUT} | A guest | - |`), /three words/);
});

test('the request log and the rows themselves are no place', () => {
  refuses(clear(GUEST, WEEK_ROW, `| a guest can check out | ${log('12:57')} | A guest can check out | - |`), /keeps every word/);
  refuses(clear(GUEST, WEEK_ROW, '| a guest can check out | [This ticket](/tickets/DOCS-9) | A guest can check out | - |'), /does not hold "A guest can check out"/);
});

test('a half no row holds is printed, and the same half kept as a line of the dump is not', () => {
  passes(clear(GUEST, GUEST_ROW), /no row holds.*and the cart is kept for a week/is);
  project.git('reset', '-q', '--hard');
  const { status, output } = commit({ [DUMP]: dump('- The cart is kept for a week `Shop`', POST, BADGE, BELL), [TICKET]: ticket(GUEST_ROW) });
  passes({ status, output }, /1 idea left the dump/);
  assert.doesNotMatch(output, /no row holds/i);
});

test('a line cut down to one of its parts needs a row for the part that left', () => {
  refuses(commit({ [DUMP]: dump('- The cart is kept for a week `Shop`', POST, BADGE, BELL) }), /A guest can check out/);
});

const replaced = (by, page = '[Gift Cards](/shop/gift-cards) | A gift card arrives by mail') => `| gift cards come by post | ${page} | ${by} |`;

test('a replaced part passes with a newer log entry, with its page or without', () => {
  passes(clear(POST, replaced(log('08:10', '2026-10-26'))), /1 idea left/);
  passes(clear(POST, replaced(log('08:10', '2026-10-26'), '- | -')), /1 idea left/);
  passes(clear(POST, replaced(log('00:30'))), /1 idea left/);
});

test('a replaced part refuses with an older entry or the same one, and with words its page does not hold', () => {
  refuses(clear(POST, replaced(log('14:05'))), /no newer than.*2026-10-25#2300/s);
  refuses(clear(POST, replaced(log('23:00'))), /no newer than/);
  refuses(clear(POST, replaced(log('08:10', '2026-10-26'), `${CHECKOUT} | A gift card arrives by mail`)), /does not hold/);
});

test('a replaced part of an idea that names no log entry passes, and is listed', () => {
  passes(clear(BELL, `| the door rings a bell | - | - | ${log('14:05')} |`), /names no log entry.*The door rings a bell/s);
});

test('a row that links a ticket by its id is held to the words of the ticket', () => {
  passes(clear(BADGE, '| make a badge for the cart that counts its lines | [FEAT-7](/tickets/FEAT-7) | a badge that counts its lines | - |'), /1 idea left/);
  refuses(clear(BADGE, '| make a badge for the cart that counts its lines | [FEAT-7](/tickets/FEAT-7) | a badge that blinks when full | - |'), /does not hold/);
  refuses(clear(BADGE, '| make a badge for the cart that counts its lines | [FEAT-8](/tickets/FEAT-8) | a badge that counts its lines | - |'), /no page at \/tickets\/FEAT-8/);
});

test('a part that stays in clearer words has the dump as its page', () => {
  const clearer = '- An open cart waits seven days for its owner `Shop`';
  passes(commit({ [DUMP]: dump(clearer, POST, BADGE, BELL), [TICKET]: ticket(GUEST_ROW, '| the cart is kept for a week | [The Dump](/ideas/dump) | An open cart waits seven days | - |') }), /1 idea left/);
});

test('a line that moves, gains a tag and an entry, or has a word mended needs no row', () => {
  passes(commit({ [DUMP]: dump(BADGE, GUEST, POST, BELL) }));
  passes(commit({ [DUMP]: dump(GUEST, POST, BADGE, `- The door rings a bell ${log('15:00')} \`Polish\``) }));
  passes(commit({ [DUMP]: dump(GUEST.replace('guest', 'visitor'), POST, BADGE, BELL) }));
  passes(commit({ [DUMP]: without(BADGE), 'docs/ideas/dump-cart.md': dump(BADGE) }));
  passes(commit({ [DUMP]: without(BADGE), 'docs/ideas/dump-cart.md': dump(), 'docs/ideas/cart.md': `# Cart\n\n${BADGE}\n` }));
});

test('a line that only loses two words needs a row for them', () => {
  refuses(commit({ [DUMP]: dump(GUEST, POST, BADGE.replace(' its lines', ''), BELL) }), /Make a badge for the cart that counts its lines/);
});

test('a ticket that moves to the archive after its page has changed passes', () => {
  project.commit({ [TICKET]: ticket(GUEST_ROW, WEEK_ROW) });
  project.commit({ 'docs/shop/checkout.md': '# Checkout\n\nWhere a sale ends.\n' });
  project.git('rm', '-q', TICKET);
  passes(commit({ 'docs/development/archive/docs/docs-9-clear-the-checkout.md': `${ticket(GUEST_ROW, WEEK_ROW)}\nAccepted.\n` }));
});

test('two short ideas are not taken for each other', () => {
  project.commit({ [DUMP]: dump('- A florist `Content`', '- A baker `Content`') });
  refuses(commit({ [DUMP]: dump('- A baker `Content`', '- A smith who sells to a florist `Content`') }), /A florist/);
});

test('a dump kept over several pages is read whole, one that is deleted included', () => {
  project.commit({ 'docs/ideas/dump/cart.md': '# Cart\n\n- The cart squeaks in the rain\n', 'docs/ideas/dump-door.md': '# Door\n\n- The door sticks in the summer\n' });
  project.git('rm', '-q', 'docs/ideas/dump/cart.md', 'docs/ideas/dump-door.md');
  refuses(project.run(CHECK), /The cart squeaks in the rain.*The door sticks in the summer|The door sticks in the summer.*The cart squeaks in the rain/s);
});

test('an idea that is the text of its own log link counts, and a page with a space in its name is read', () => {
  const linked = '- [The clock strikes thirteen](/records/log/2026-10-25#1257)';
  project.commit({ [DUMP]: dump(...IDEAS, linked), 'docs/ideas/dump of doors.md': '# Doors\n\n- The door sticks in the summer\n' });
  refuses(commit({ [DUMP]: dump(...IDEAS) }), /The clock strikes thirteen/);
  project.git('reset', '-q', '--hard');
  refuses(commit({ 'docs/ideas/dump of doors.md': '# Doors\n' }), /The door sticks in the summer/);
});

test('an address with a bare percent sign names no page, and the check goes on', () => {
  refuses(clear(GUEST, WEEK_ROW, '| a guest can check out | [Checkout](/shop/100%) | A guest checks out without an account | - |'), /no page at \/shop\/100%/);
});

test('an idea written as a paragraph counts as one, and the summary and a heading do not', () => {
  project.commit({ [DUMP]: `${dump(...IDEAS)}\nThe shop opens at night in the winter.\n` });
  refuses(commit({ [DUMP]: dump(...IDEAS) }), /The shop opens at night in the winter/);
  passes(commit({ [DUMP]: `${dump(...IDEAS).replace('The raw ideas of the shop, oldest first.', 'What waits.').replace('## Checkout', '## The Till')}\nThe shop opens at night in the winter.\n` }));
});

test('a line of a category page may leave freely', () => {
  project.commit({ 'docs/ideas/places.md': '# Places\n\n- The till - where a sale ends\n' });
  passes(commit({ 'docs/ideas/places.md': '# Places\n' }));
});

test('a row on an archived ticket counts, and rows may land before their idea leaves', () => {
  project.commit({ 'docs/development/archive/docs/docs-9.md': ticket(GUEST_ROW, WEEK_ROW) });
  passes(commit({ [DUMP]: without(GUEST) }), /1 idea left/);
});

test('an old row whose page has changed refuses no other commit, and counts for no idea that leaves', () => {
  project.commit({ [TICKET]: ticket(GUEST_ROW, WEEK_ROW) });
  project.commit({ 'docs/shop/checkout.md': '# Checkout\n\nWhere a sale ends.\n' });
  passes(commit({ [TICKET]: `${ticket(GUEST_ROW, WEEK_ROW)}\nA line more.\n` }));
  refuses(commit({ [DUMP]: without(GUEST) }), /does not hold/);
});

test('a new row is read at its own commit, before its idea leaves', () => {
  refuses(commit({ [TICKET]: ticket(`| a guest can check out | ${CHECKOUT} | Everybody checks out as a guest | - |`) }), /does not hold/);
});

test('a pipe in a cell and a relative link are read', () => {
  project.commit({ 'docs/shop/sizes.md': '# Sizes\n\n- A shirt comes in S | M | L alone.\n', [DUMP]: dump('- shirts in S | M | L') });
  passes(commit({ [DUMP]: dump(), [TICKET]: ticket('| shirts in S \\| M \\| L | [Sizes](../../shop/sizes.md#sizes) | A shirt comes in S \\| M \\| L | - |') }), /1 idea left/);
});

test('the example table of the standard refuses no commit that adopts it, wherever the docs hold the standards', () => {
  project.write('coentrify.json', JSON.stringify({ workflow: 'tickets', folders: { docs: 'docs', standards: 'docs/standards' } }));
  const page = 'tickets-workflow/processing-the-ideas-the-rows.md';
  const standard = readFileSync(new URL(`../../standards/${page}`, import.meta.url), 'utf8');
  assert.match(standard, /^### Cleared Ideas$/m, 'the standard shows no example any more, so this case tests nothing');
  const example = standard.replaceAll('(/shop/', '(/no-such-shop/');
  assert.deepEqual(commit({ [`docs/standards/${page}`]: example }), { status: 0, output: '' });
  refuses(commit({ [TICKET]: example }), /no page at \/no-such-shop\/checkout/);
});

test('a row in a standard counts for no idea that leaves', () => {
  project.write('coentrify.json', JSON.stringify({ workflow: 'tickets', folders: { docs: 'docs', standards: 'docs/standards' } }));
  refuses(commit({ [DUMP]: without(GUEST), 'docs/standards/tickets-workflow/rows.md': ticket(GUEST_ROW, WEEK_ROW) }), /"A guest can check out[^\n]*left the dump, and no row says/);
});

test('a commit that touches no idea and no row passes in silence', () => {
  const { status, output } = commit({ 'docs/shop/checkout.md': '# Checkout\n' });
  assert.equal(status, 0, output);
  assert.equal(output, '');
});

test('a dump of two thousand ideas is cleared of two hundred in time', () => {
  const ideas = Array.from({ length: 2000 }, (_, index) => `- Shelf ${index} holds the jars of the town number ${index} for the winter \`Content\``);
  project.commit({ [DUMP]: dump(...ideas), 'docs/shop/shelves.md': '# Shelves\n\n- Each shelf holds the jars of one town.\n' });
  const rows = ideas.slice(0, 200).map((_, index) => `| shelf ${index} holds the jars of the town number ${index} for the winter | [Shelves](/shop/shelves) | shelf holds the jars of one town | - |`);
  project.stage({ [DUMP]: dump(...ideas.slice(200)), [TICKET]: ticket(...rows) });
  const start = Date.now();
  passes(project.run(CHECK), /200 ideas left/);
  assert.ok(Date.now() - start < 3000, `took ${Date.now() - start} ms`);
});
