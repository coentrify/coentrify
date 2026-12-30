// The cases of the Lesson spec, run against the base script.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { Project } from './project.mjs';

const PAGE = 'docs/records/lessons.md';
const TICKET = 'docs/development/tickets/feat-1.md';
const LESSON = {
  kind: 'Doors',
  by: 'builder-1',
  score: '60',
  happened: 'two of two doors turned down, "too small"',
  cause: 'no door was held beside a person',
  question: 'Who walks through this door, and how tall are they beside it?',
  better: 'one look in its frame',
  change: 'docs/design/door.md, a door is judged in its frame',
};

let project;
beforeEach(() => {
  project = new Project().write('docs/design/door.md', '# Door\n');
});
afterEach(() => project.remove());

const flags = (parts) => Object.entries(parts).flatMap(([name, value]) => [`--${name}`, value]);
const write = (changes = {}, page = PAGE) => project.run('lesson.mjs', 'write', page, ...flags({ ...LESSON, ...changes }));
const judge = (verdict, by = 'conductor', page = PAGE, kind = 'Doors') => project.run('lesson.mjs', 'judge', page, ...flags({ kind, by, verdict }));
const read = (page = PAGE) => readFileSync(join(project.root, page), 'utf8');

test('a lesson is written in the form, on a new page and under the ones that stand', () => {
  assert.equal(write().status, 0);
  assert.match(
    read(),
    /^# Lessons\n\n## Doors\n\n- Written: \d{4}-\d{2}-\d{2} \d{2}:\d{2}, by builder-1\n- Score: 60\n- Happened: two of two .*\n- Cause: no door .*\n- Question: Who walks .*\?\n- Ten higher: one look .*\n- Change: docs\/design\/door\.md, .*\n- Judged: open\n$/,
  );
  assert.equal(write({ kind: 'Windows' }).status, 0);
  assert.match(read(), /- Judged: open\n\n## Windows\n\n- Written: /);
});

test('a lesson in a ticket lands under Learned, and the rest stays as it was', () => {
  const head = '# Make A Door\n\nA door opens.\n\n## Done\n\n### Proof\n\n- Try it: open the door\n\n### Learned\n';
  const tail = '\n### Issue For Coentrify\n\nNone.\n';
  project.write(TICKET, `${head}${tail}`);
  assert.equal(write({}, TICKET).status, 0);
  const page = read(TICKET);
  assert.ok(page.startsWith(`${head}\n#### Doors\n\n- Written: `), page);
  assert.ok(page.endsWith(`- Judged: open\n${tail}`), page);
  assert.equal(judge('dropped: the frame was a slip', 'conductor', TICKET).status, 0);
  assert.ok(read(TICKET).endsWith(`- Judged: dropped: the frame was a slip, by conductor\n${tail}`), read(TICKET));
});

test('an empty part, a score past 100, a resolve and a change with no place refuse, and make no page', () => {
  for (const wrong of [{ happened: ' ' }, { score: '101' }, { cause: 'I should be more careful' }, { change: 'docs/a.md, pay more attention' }, { change: 'doors get better' }, { question: '' }, { question: 'the size of the door' }, { question: 'none:' }, { question: 'Was I careful enough, or should I be more careful?' }]) {
    const result = write(wrong);
    assert.equal(result.status, 1, JSON.stringify(wrong));
    assert.match(result.output, /\(Work Ends With A Look Back: The Lesson\)/);
  }
  assert.equal(existsSync(join(project.root, PAGE)), false);
});

test('no change passes with a reason, and refuses without one', () => {
  assert.equal(write({ change: 'none:' }).status, 1);
  assert.equal(write({ change: 'none: the size suited this door alone' }).status, 0);
});

test('a lesson without a question that would have helped says why', () => {
  assert.equal(write({ question: 'none: the frame broke in transport' }).status, 0);
  assert.match(read(), /- Question: none: the frame broke in transport\n/);
});

test('the writer never judges, and another name does', () => {
  write();
  const before = read();
  const own = judge('kept: docs/design/door.md', 'Builder-1');
  assert.equal(own.status, 1);
  assert.match(own.output, /Whoever learned it never judges it/);
  assert.equal(read(), before);
  assert.equal(judge('kept: 85f1950').status, 0);
  assert.match(read(), /- Judged: kept: 85f1950, by conductor\n$/);
});

test('a verdict with no place, no reason or no open lesson refuses', () => {
  write();
  for (const verdict of ['kept: yes', 'dropped: no', 'fine']) {
    assert.equal(judge(verdict).status, 1, verdict);
  }
  assert.equal(judge('kept: docs/design/door.md', 'conductor', PAGE, 'Windows').status, 1);
  assert.equal(judge('kept: docs/design/door.md').status, 0);
  assert.equal(judge('kept: docs/design/door.md').status, 1);
});

test('a verdict that names a commit refuses in a ticket and passes on the lessons page', () => {
  project.write(TICKET, '# Make A Door\n\n## Done\n\n### Learned\n');
  write({}, TICKET);
  assert.match(judge('kept: 3faa6b8', 'conductor', TICKET).output, /a ticket names no commit/);
  assert.equal(judge('kept: docs/design/door.md', 'conductor', TICKET).status, 0);
  write();
  assert.equal(judge('kept: 3faa6b8').status, 0);
});

test('a second lesson on an open kind refuses, and one on a judged kind replaces it and prints it', () => {
  write();
  write({ kind: 'Windows' });
  assert.equal(write().status, 1);
  judge('kept: docs/design/door.md');
  const result = write({ cause: 'the frame was drawn after the door' });
  assert.equal(result.status, 0);
  assert.match(result.output, /too weak:\n## Doors\n[\s\S]*no door was held beside a person/);
  assert.equal(read().match(/^## Doors$/gm).length, 1);
  assert.match(read(), /the frame was drawn after the door/);
  assert.match(read(), /^# Lessons\n\n## Windows\n[\s\S]*- Judged: open\n\n## Doors\n/);
});

test('its writer corrects an open lesson with --correct, which prints the old one, and nobody else does', () => {
  const correct = (changes) => project.run('lesson.mjs', 'write', PAGE, ...flags({ ...LESSON, ...changes }), '--correct');
  assert.equal(correct().status, 1);
  assert.equal(existsSync(join(project.root, PAGE)), false);
  write();
  const before = read();
  assert.match(write().output, /--correct/);
  const other = correct({ by: 'builder-2' });
  assert.equal(other.status, 1);
  assert.equal(read(), before);
  const own = correct({ cause: 'the frame was drawn after the door' });
  assert.equal(own.status, 0, own.output);
  assert.match(own.output, /corrected[^\n]*:\n## Doors\n[\s\S]*no door was held beside a person/);
  assert.equal(read().match(/^## Doors$/gm).length, 1);
  assert.match(read(), /the frame was drawn after the door[\s\S]*- Judged: open\n$/);
  judge('kept: docs/design/door.md');
  assert.equal(correct().status, 1);
});

test('a Done part with no Learned heading gets it, and a ticket with no Done part refuses', () => {
  const head = '# Make A Door\n\n## Done\n\n### Proof\n\n- Try it: open the door\n';
  for (const tail of ['', '\n### Issue For Coentrify\n\nNone.\n', '\n## Notes\n\nNone.\n']) {
    project.write(TICKET, `${head}${tail}`);
    assert.equal(write({}, TICKET).status, 0);
    const page = read(TICKET);
    assert.ok(page.startsWith(`${head}\n### Learned\n\n#### Doors\n\n- Written: `), page);
    assert.ok(page.endsWith(`- Judged: open\n${tail}`), page);
  }
  const bare = '# Make A Door\n\nA door opens.\n';
  project.write(TICKET, bare);
  const result = write({}, TICKET);
  assert.equal(result.status, 1);
  assert.match(result.output, /no Done part/);
  assert.equal(read(TICKET), bare);
});

test('a lesson is kept once a place it names has changed, and refuses while none has', () => {
  project.commitAt('2026-01-05 10:00', { 'docs/design/door.md': '# Door\n', 'docs/design/frame.md': '# Frame\n' });
  write();
  const before = read();
  for (const verdict of ['kept: docs/design/door.md', 'kept: [Door](/design/door), as proposed', 'kept: door.md and docs/design/frame.md']) {
    const refused = judge(verdict);
    assert.equal(refused.status, 1, verdict);
    assert.match(refused.output, /ha(?:s|ve) not changed[^\n]*Make the change first, or file it as a ticket and name the ticket/);
    assert.equal(read(), before);
  }
  const takes = (verdict) => {
    const result = judge(verdict);
    assert.equal(result.status, 0, `${verdict}: ${result.output}`);
    write();
  };
  takes('kept: FEAT-12 holds the change');
  takes('kept: https://github.com/one/two/issues/12');
  takes('dropped: the frame was a slip');
  project.write('docs/design/door.md', '# Door\n\nJudged in its frame.\n');
  takes('kept: docs/design/door.md');
  takes('kept: [Door](/design/door), as proposed');
  project.commit({});
  takes('kept: door.md and docs/design/frame.md');
  assert.equal(judge('kept: docs/design/oor.md').status, 1);
});

const contributor = () => project.write('coentrify.json', JSON.stringify({ folders: { docs: 'docs' }, contributor: true }));
const BEYOND = 'A thing people use is drawn beside a person first';
const ISSUE = 'https://github.com/a/b/issues/12';
const settle = (filed, page = PAGE, kind = 'Doors') => project.run('lesson.mjs', 'file', page, ...flags({ kind, by: 'conductor', filed }));
const keep = (changes = {}, page = PAGE) => project.run('lesson.mjs', 'judge', page, ...flags({ kind: 'Doors', by: 'conductor', verdict: 'kept: DEBT-4', ...changes }));

test('a contributor says whether a lesson holds beyond the project, and another project need not', () => {
  assert.equal(write().status, 0);
  assert.doesNotMatch(read(), /Beyond/);
  contributor();
  assert.match(write({ kind: 'Windows' }).output, /--beyond/);
  for (const wrong of ['no:', 'no: ours', 'yes']) {
    assert.equal(write({ kind: 'Windows', beyond: wrong }).status, 1, wrong);
  }
  assert.equal(write({ kind: 'Windows', beyond: BEYOND }).status, 0);
  assert.match(read(), /- Change: .*\n- Beyond: A thing people use .*\n- Judged: open\n$/);
  assert.equal(write({ kind: 'Roofs', beyond: 'no: only our own exporter does this' }).status, 0);
});

test('a kept lesson that holds beyond the project says where it went, and a dropped one need not', () => {
  contributor();
  write({ beyond: BEYOND });
  const before = read();
  assert.match(keep().output, /--filed/);
  for (const wrong of ['soon', 'waits:', 'no: ours']) {
    assert.equal(keep({ filed: wrong }).status, 1, wrong);
  }
  assert.equal(read(), before);
  assert.equal(keep({ filed: ISSUE }).status, 0);
  assert.ok(read().endsWith(`- Judged: kept: DEBT-4, by conductor\n- Filed: ${ISSUE}\n`), read());
  write({ kind: 'Windows', beyond: BEYOND });
  assert.equal(judge('dropped: the window was a slip', 'conductor', PAGE, 'Windows').status, 0);
  write({ kind: 'Roofs', beyond: 'no: only our own exporter does this' });
  assert.equal(keep({ kind: 'Roofs' }).status, 0);
});

test('what waits is listed by kind over every page, with the count of kept and filed, until it is filed', () => {
  contributor();
  write({ beyond: BEYOND });
  assert.equal(keep({ filed: 'waits: seen on one door' }).status, 0);
  project.write(TICKET, '# Make A Door\n\n## Done\n\n### Learned\n');
  write({ beyond: BEYOND }, TICKET);
  assert.equal(keep({ filed: 'waits: seen on one door' }, TICKET).status, 0);
  const listed = project.run('lesson.mjs', 'beyond');
  assert.equal(listed.status, 0, listed.output);
  assert.match(listed.output, /2 kept, 0 filed, 2 wait/);
  assert.match(listed.output, /Doors: 2\n/);
  for (const page of [PAGE, TICKET]) {
    assert.ok(listed.output.includes(`${page}: ${BEYOND}`), listed.output);
  }
  assert.equal(settle('soon').status, 1);
  assert.equal(settle(ISSUE).status, 0);
  assert.ok(read().endsWith(`- Filed: ${ISSUE}\n`), read());
  assert.match(project.run('lesson.mjs', 'beyond').output, /2 kept, 1 filed, 1 waits/);
  assert.equal(settle(ISSUE).status, 1);
});

test('a lesson that waits to be filed is never replaced by the next one of its kind', () => {
  contributor();
  write({ beyond: BEYOND });
  keep({ filed: 'waits: seen on one door' });
  assert.equal(write({ beyond: BEYOND, happened: 'a third door, turned down' }).status, 0);
  assert.equal(read().match(/^## Doors$/gm).length, 2);
  assert.equal(keep({ filed: '#12' }).status, 0);
  assert.equal(settle('#12').status, 0);
});

test('with filing on automatic a lesson never waits for the director, and one that already does is marked', () => {
  const YES = "waits: the director's yes on a public issue";
  const ONCE = 'waits: it happened once so far';
  contributor();
  write({ beyond: BEYOND });
  assert.equal(keep({ filed: YES }).status, 0);
  project.write('coentrify.json', JSON.stringify({ folders: { docs: 'docs' }, contributor: true, filing: 'automatic' }));
  assert.match(project.run('lesson.mjs', 'beyond').output, /said yes already/);
  const before = read();
  assert.match(settle(YES).output, /standing yes/);
  assert.equal(read(), before);
  assert.equal(settle(ONCE).status, 0);
  assert.doesNotMatch(project.run('lesson.mjs', 'beyond').output, /said yes already/);
  write({ kind: 'Windows', beyond: BEYOND });
  assert.equal(keep({ kind: 'Windows', filed: YES }).status, 1);
  assert.equal(keep({ kind: 'Windows', filed: ONCE }).status, 0);
});

test('a lesson waits for something that can be seen to have happened, and never for a batch, a day or later', () => {
  contributor();
  write({ beyond: BEYOND });
  const before = read();
  for (const reason of ['goes with the next batch', 'filed at the end of the day', 'we will do it later', 'the sweep of next week', 'filed on 2026-12-31 with the rest']) {
    const refused = keep({ filed: `waits: ${reason}` });
    assert.equal(refused.status, 1, reason);
    assert.match(refused.output, /something that can be seen to have happened, such as a second case/);
    assert.equal(read(), before);
  }
  assert.equal(keep({ filed: 'waits: a second case, seen on one door' }).status, 0);
  assert.equal(settle('waits: it goes with the next batch').status, 1);
});

test('a second lesson of a kind that waits says so, and the list marks one that waits on a batch', () => {
  contributor();
  write({ beyond: BEYOND });
  assert.doesNotMatch(keep({ filed: 'waits: seen on one door' }).output, /too/);
  write({ beyond: BEYOND, happened: 'a third door, turned down' });
  assert.match(keep({ filed: 'waits: seen on another door' }).output, /1 other lesson on Doors waits too.*one issue/);
  project.write(PAGE, read().replace('waits: seen on one door', 'waits: goes with the next batch'));
  const listed = project.run('lesson.mjs', 'beyond').output;
  assert.equal(listed.match(/file it now/g).length, 1, listed);
});
