// The reader of shell commands every gate shares: which commands a line runs, wherever they stand in it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isUnread, programWords, simpleCommands } from '../../tools/scripts/shell-words.mjs';

const programs = (command) => simpleCommands(command).map((words) => programWords(words).join(' ')).filter(Boolean);
const runs = (command, wanted) => assert.ok(programs(command).includes(wanted), `${JSON.stringify(command)} runs ${JSON.stringify(programs(command))}`);
const DROP = 'git branch -D side';

test('a command is found in the body of a loop, a condition, a case, a group and a subshell', () => {
  for (const command of [
    DROP, `for x in 1 2; do ${DROP}; done`, `for x in 1 2\ndo\n  ${DROP}\ndone`, `while read x; do ls; ${DROP}; done < list`, `until ${DROP}; do sleep 1; done`,
    `if ls; then ${DROP}; fi`, `if ${DROP}; then ls; fi`, `if ls; then ls; elif ls; then ls; else ${DROP}; fi`, `case x in a) ${DROP};; esac`, `{ ${DROP}; }`, `(${DROP})`, `( cd x && ${DROP} )`,
    `! ${DROP}`, `drop() { ${DROP}; }; drop`, `if ! ${DROP}; then ls; fi`, `for x in 1; do if ls; then { ${DROP}; }; fi; done`, `bash -c "if ls; then ${DROP}; fi"`, `for x in 1; do env A=1 ${DROP}; done`,
  ]) {
    runs(command, DROP);
  }
});

test('a word that only looks like a part of a loop stays a word', () => {
  assert.deepEqual(programs('echo do git branch -D side'), ['echo do git branch -D side']);
  assert.deepEqual(programs('grep -rn "then git stash" docs'), ['grep -rn then git stash docs']);
});

test('a variable the command sets itself is filled in, with every value it can have', () => {
  runs('b=side; git branch -D $b', DROP);
  runs('b=side\ngit branch -D "$b"', DROP);
  runs('export b=side && git branch -D ${b}', DROP);
  runs('for b in main side; do git branch -D $b; done', DROP);
  runs('for b in main side; do git branch -D "$b"; done', 'git branch -D main');
  runs('if ls; then b=side; else b=dev; fi; git branch -D $b', DROP);
  runs('c="git branch"; $c -D side', DROP);
  runs('b=side; bash -c "git branch -D $b"', DROP);
  runs("bash -c 'b=side; git branch -D $b'", DROP);
  runs('b=side; echo "$(git branch -D $b)"', DROP);
  runs('p=si; git branch -D ${p}de', DROP);
  runs('m="a b"; git commit -m "$m"', 'git commit -m a b');
  assert.equal(simpleCommands('m="a b"; git commit -m "$m"').at(-1).length, 4, 'a quoted value stays one word');
});

test('a variable nothing on the line sets stays as it is written, and says so', () => {
  for (const command of ['git branch -D $b', 'git branch -D $1', 'git branch -D "$@"', 'git branch -D "$(cat list)"', 'b=$(cat list); git branch -D $b', 'while read b; do git branch -D $b; done']) {
    const words = simpleCommands(command).map(programWords).find(([program]) => program === 'git');
    assert.ok(isUnread(words.at(-1)), command);
  }
  assert.ok(!isUnread('side'));
  runs("git commit -m 'costs $5 or $b'", 'git commit -m costs $5 or $b');
  runs('b=side; echo \'$b\'', 'echo $b');
});

test('a list of many values is read in no time', () => {
  const values = Array.from({ length: 400 }, (_, index) => `side-${index}`).join(' ');
  const start = Date.now();
  runs(`for a in ${values}; do for b in ${values}; do git branch -D $a $b; done; done; git status`, 'git status');
  assert.ok(Date.now() - start < 1000);
});

test('a wrapper goes with its options, the value of each and what it reads before its command', () => {
  for (const wrapped of [
    'nice', 'nice -n 10', 'nice -n10', 'nice -10', 'nice --adjustment 10', 'nice --adjustment=10', 'timeout 60', 'timeout -k 5 60s', 'timeout -sKILL 60', 'timeout --signal=KILL --foreground 1m', 'sudo', 'sudo -u me', 'sudo -nu me', 'sudo -ume -E',
    'sudo --user me A=1', 'sudo --', 'env -u HOME', 'env -i -C /x A=1', 'xargs -n 1', 'xargs -0 -I {}', 'xargs -0n 1 -P4', 'exec -a name', 'time -p', 'time -f %e -o log', 'stdbuf -oL -e 0', 'ionice -c 3', 'ionice -c2 -n 7', 'setsid -w', 'nohup nice -n 5 timeout 60',
    'flock /tmp/lock', 'flock -w 10 /tmp/lock', 'A=1 /usr/bin/timeout 60 /usr/bin/nice -n 1', 'caffeinate -i -t 60', 'command',
  ]) {
    assert.deepEqual(programs(`${wrapped} ${DROP}`), [DROP], wrapped);
  }
  assert.deepEqual(programs('timeout 60 bash -c "git branch -D side"'), ['bash -c git branch -D side', DROP], 'a script behind a wrapper');
  assert.deepEqual(programs('echo timeout 60 git stash'), ['echo timeout 60 git stash'], 'a word that only names a wrapper');
  assert.deepEqual(programs('timeout 60'), [], 'a wrapper with nothing behind it');
});
