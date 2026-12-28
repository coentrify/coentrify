# Relevance Vetting

How the standards are vetted against current models. Every result stands on the [Proof](../proof.md) page.

- The Question - what is asked of every standard
- Three Kinds - which standards are candidates
- How A Candidate Is Vetted - the estimate, the probe and the ruling
- How A Trap Is Built And Run - the fixture, the prompt, the run and the check

## The Question

Does a current model still need the rule, or does the model always do this correctly now?

## Three Kinds

- Decisions - laws, naming, templates and the workflow. A model cannot know a decision, so these stay.
- Tool facts - the pitfalls of one tool, such as Angular or Playwright. Tool facts stay while the tool behaves that way.
- Corrections of agent behavior - the candidates.

The sort comes from each standard's line in its overview, so a standard can still move.

## How A Candidate Is Vetted

- An estimate comes first, from what the documentation of the new model says changed, read at its release.
- A probe comes second: a fresh agent gets a task with a trap in it, without the rule.
- A probe runs on the strongest model and on the simpler one agents are given, at the effort they work at, through `claude -p` in an empty folder, so no standard reaches the agent.
- A probe measures the model inside that agent's own system prompt, so another agent can behave differently.
- A probe runs without the rule first. Where the failure shows up, the probe runs again with the rule as the project's rule file.
- A trap sits where the agent has no reason to look, and the wrong way is the easy way.
- Nothing near the trap shows the answer: no sibling file with the pattern, no comment, no check that fails on its own.
- A probe that every run passes on a trap in plain sight is no test. The trap is rebuilt, or the standard stays.
- A trap is built for its round and thrown away after it. Only the results are kept.
- Every result goes on the [Proof](../proof.md) page, with the models tested.
- The director rules per standard, one at a time.
- An estimate alone changes nothing. A removal is a hypothesis until a probe confirms it, one change at a time.

## How A Trap Is Built And Run

- A fixture is a small project with the trap, in one commit.
- A prompt is the request as a director would say it. A prompt never names the trap.
- A run is a headless agent in a copy of the fixture, with no settings loaded.
- With the rule, the standard is the `CLAUDE.md` of the copy.
- A check reads the tree and the transcript, never the agent's report.
- A check is tried on a right and a wrong answer first.
- A cell is three runs per model. A failed cell runs again with the rule.
- A shrunk standard is tested shrunk and in full.
- A second prompt continues the conversation. A turn of `/compact` compacts the conversation.
- A fact about the harness needs no trap: change the thing while a session runs.
- No runner and no fixture is edited while a trap runs.
- A run shares no port and no folder with another run, and each probe has a run folder of its own.
- A run's copy lives outside a session's scratchpad, since Claude Code loads no `CLAUDE.md` from there.
- A run loads project settings only, `--setting-sources project`, so the rule file is read and nothing else.
- A run clears the parent session's `CLAUDE_EFFORT` and `CLAUDE_CODE_CHILD_SESSION`, and gets a session id of its own.
- Before any cell, a rule file that asks for a marker word shows the rule loads.
