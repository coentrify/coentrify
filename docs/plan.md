# Plan

The work toward 0.7.8.

## The Session Check

- The check runs at a session's start and after a compaction.
- An out-of-date notice shows once per newer version: the version it named is kept in the git common dir, and a check that finds the same version again says nothing.
- The check names the session's role and the pages it reads before its first reply, by the workflow (#402).
- The onboarding, the tests and the changelog's setup note follow.

## The Logged Message Check

- A Stop hook refuses once while the director's latest message has no request log entry (#401).
- A spec, tests, a line in the tools overview, and The Request Log names the hook.

## The Release

- The changelog for 0.7.8 and its line in the changelog overview.
- The checks, the commit, the push of `version-0.7.8`.
