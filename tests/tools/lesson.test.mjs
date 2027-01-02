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

const contributor = (filing) => project.write('coentrify.json', JSON.stringify({ folders: { docs: 'docs' }, contributor: true, filing }));
const BEYOND = 'A thing people use is drawn beside a person first';
const ISSUE = 'https://github.com/a/b/issues/12';
const settle = (filed, page = PAGE, kind = 'Doors') => project.run('lesson.mjs', 'file', page, ...flags({ kind, by: 'conductor', filed }));
const keep = (changes = {}, page = PAGE) => project.run('lesson.mjs', 'judge', page, ...flags({ kind: 'Doors', by: 'conductor', verdict: 'kept: DEBT-4', ...changes }));

test('a contributor says whether a lesson holds beyond the project, and another project need not', () => {
  assert.equal(write().status, 0);
  assert.doesNotMatch(read(), /Beyond|Filed/);
  contributor();
  assert.match(write({ kind: 'Windows' }).output, /--beyond/);
  for (const wrong of ['no:', 'no: ours', 'yes']) {
    assert.equal(write({ kind: 'Windows', beyond: wrong }).status, 1, wrong);
  }
  assert.equal(write({ kind: 'Windows', beyond: BEYOND }).status, 0);
  assert.match(read(), /- Change: .*\n- Beyond: A thing people use .*\n- Judged: open\n- Filed: open\n$/);
  assert.equal(write({ kind: 'Roofs', beyond: 'no: only our own exporter does this' }).status, 0);
  assert.match(read(), /- Judged: open\n$/);
});

test('a lesson for other projects is filed right away, before anybody judges it, and says how', () => {
  contributor('automatic');
  const written = write({ beyond: BEYOND });
  assert.match(written.output, /File it now as an issue.*lesson\.mjs file docs\/records\/lessons\.md --kind "Doors"/s);
  assert.doesNotMatch(written.output, /director/);
  assert.equal(settle(ISSUE).status, 0);
  assert.ok(read().endsWith(`- Judged: open\n- Filed: ${ISSUE}\n`), read());
  assert.equal(keep().status, 0);
  assert.ok(read().endsWith(`- Judged: kept: DEBT-4, by conductor\n- Filed: ${ISSUE}\n`), read());
  assert.match(settle(ISSUE).output, /holds no lesson on Doors that is still to be filed/);
  contributor();
  assert.match(write({ kind: 'Windows', beyond: BEYOND }).output, /Draft it now.*director/s);
  assert.doesNotMatch(write({ kind: 'Roofs', beyond: 'no: only our own exporter does this' }).output, /file/i);
});

test('a lesson never waits, whatever the reason', () => {
  for (const filing of ['automatic', 'review']) {
    contributor(filing);
    write({ kind: filing, beyond: BEYOND });
    const before = read();
    for (const reason of ['goes with the next batch', 'a second case, seen on one door', "the director's yes on a public issue"]) {
      for (const refused of [settle(`waits: ${reason}`, PAGE, filing), keep({ kind: filing, filed: `waits: ${reason}` })]) {
        assert.equal(refused.status, 1, reason);
        assert.match(refused.output, /a lesson never waits.*One case is enough.*the source/s);
      }
    }
    for (const wrong of ['soon', 'open', 'no: ours']) {
      assert.equal(settle(wrong, PAGE, filing).status, 1, wrong);
    }
    assert.equal(read(), before);
    assert.equal(settle('no: the exporter is our own work', PAGE, filing).status, 0);
  }
});

test('a draft settles a lesson only where the director looks at each filing', () => {
  contributor('automatic');
  write({ beyond: BEYOND });
  assert.match(settle('docs/development/drafts/doors.md').output, /names the issue/);
  assert.equal(settle('FEAT-3').status, 1);
  contributor('review');
  assert.equal(settle('docs/development/drafts/doors.md').status, 0);
});

test('what is still to be filed is listed by kind over every page, with the counts, until it is filed', () => {
  contributor();
  write({ beyond: BEYOND });
  project.write(TICKET, '# Make A Door\n\n## Done\n\n### Learned\n');
  write({ beyond: BEYOND }, TICKET);
  assert.equal(keep({}, TICKET).status, 0);
  write({ kind: 'Roofs', beyond: 'no: only our own exporter does this' });
  write({ kind: 'Windows', beyond: BEYOND });
  assert.equal(judge('dropped: the window was never made', 'conductor', PAGE, 'Windows').status, 0);
  const listed = project.run('lesson.mjs', 'beyond');
  assert.equal(listed.status, 0, listed.output);
  assert.match(listed.output, /2 for other projects, 0 filed, 2 to file/);
  assert.match(listed.output, /Doors: 2\n/);
  assert.doesNotMatch(listed.output, /Windows|Roofs/);
  for (const page of [PAGE, TICKET]) {
    assert.ok(listed.output.includes(`${page}: ${BEYOND}`), listed.output);
  }
  assert.equal(settle(ISSUE).status, 0);
  assert.match(project.run('lesson.mjs', 'beyond').output, /2 for other projects, 1 filed, 1 to file/);
});

test('a lesson an older version left waiting, or left without a Filed line, is still to be filed', () => {
  contributor();
  write({ beyond: BEYOND });
  keep();
  const page = read();
  for (const old of ['- Filed: waits: goes with the next batch\n', '']) {
    project.write(PAGE, page.replace('- Filed: open\n', old));
    assert.match(project.run('lesson.mjs', 'beyond').output, /1 for other projects, 0 filed, 1 to file/);
    assert.equal(settle(ISSUE).status, 0);
    assert.ok(read().endsWith(`- Judged: kept: DEBT-4, by conductor\n- Filed: ${ISSUE}\n`), read());
  }
});

test('a lesson still to be filed is never replaced by the next one of its kind, and a correction keeps its issue', () => {
  contributor();
  write({ beyond: BEYOND });
  keep();
  assert.equal(write({ beyond: BEYOND, happened: 'a third door, turned down' }).status, 0);
  assert.equal(read().match(/^## Doors$/gm).length, 2);
  assert.equal(settle('#12').status, 0);
  assert.equal(settle('#13').status, 0);
  const corrected = project.run('lesson.mjs', 'write', PAGE, ...flags({ ...LESSON, beyond: BEYOND, happened: 'a fourth door' }), '--correct');
  assert.equal(corrected.status, 0, corrected.output);
  assert.match(read(), /a fourth door[\s\S]*- Judged: open\n- Filed: #13\n$/);
  assert.equal(read().match(/^## Doors$/gm).length, 2);
  assert.equal(keep().status, 0);
  assert.equal(write({ beyond: BEYOND, happened: 'a fifth door' }).status, 0);
  assert.equal(read().match(/^## Doors$/gm).length, 1);
});

test('a lesson with no verdict line takes its issue at its own end, and the page keeps its front matter', () => {
  contributor();
  write({ beyond: BEYOND });
  write({ kind: 'Windows', beyond: BEYOND });
  const [doors, windows] = read().replace('# Lessons\n\n', '').split(/\n(?=## Windows)/);
  const bare = doors.replace('- Judged: open\n- Filed: open\n', '');
  project.write(PAGE, `---\nid: FEAT-1\n---\n\n${bare}\n${windows}`);
  assert.equal(settle(ISSUE).status, 0);
  assert.equal(read(), `---\nid: FEAT-1\n---\n\n${bare}- Filed: ${ISSUE}\n\n${windows}`);
});

test('rotate moves settled lessons from earlier months into monthly archive files and leaves open, unfiled and current lessons', () => {
  contributor();
  write({ kind: 'Doors', beyond: BEYOND });
  keep({ kind: 'Doors', filed: ISSUE });
  write({ kind: 'Windows', beyond: BEYOND });
  keep({ kind: 'Windows' });
  write({ kind: 'Roofs', beyond: 'no: only our own exporter does this' });
  write({ kind: 'Floors', beyond: 'no: only our own exporter does this' });
  keep({ kind: 'Floors' });
  // Backdate Doors (settled), Windows (unfiled) and Roofs (open) to an earlier month; keep Floors in the current month.
  const seeded = read()
    .replace(/(## Doors\n\n- Written: )\d{4}-\d{2}-\d{2}/, '$12025-11-10')
    .replace(/(## Windows\n\n- Written: )\d{4}-\d{2}-\d{2}/, '$12025-11-12')
    .replace(/(## Roofs\n\n- Written: )\d{4}-\d{2}-\d{2}/, '$12025-11-14');
  project.write(PAGE, seeded);
  const rotated = project.run('lesson.mjs', 'rotate');
  assert.equal(rotated.status, 0, rotated.output);
  assert.match(rotated.output, /rotated 1 lesson.*lessons-2025-11\.md/);
  const active = read();
  assert.doesNotMatch(active, /## Doors/);
  assert.match(active, /## Windows/);
  assert.match(active, /## Roofs/);
  assert.match(active, /## Floors/);
  const archived = read('docs/records/archive/lessons-2025-11.md');
  assert.match(archived, /^# Lessons - 2025-11\n\n## Doors/);
  assert.match(project.run('lesson.mjs', 'rotate').output, /nothing to rotate/);
});
