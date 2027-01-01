# A Feel Is Tuned While It Plays

In the development build, the numbers behind a feel are changed with the game running, and a remark is sent from the very moment it is about, with one key.

Relevant for: a game whose feel is still being found.

## Why

A jump that is changed in a file and built again takes minutes per try, and by then the hand has forgotten the last one. A remark written down after play has lost the place, the speed and what was on the screen.

## The Panel

- The numbers of one feel, such as a jump, a blow or a camera, stand together on one panel, about ten at most.
- Each number is named by what it does to the hand, such as "how long the jump hangs", with its value and its unit beside it.
- A change holds at once, with no restart.
- Two sets of values are kept side by side, and one key switches between them during play, so each is felt right after the other.
- One button goes back to the values the game ships with.
- The game reads the numbers from a file, and a set the director keeps is written to that file, so nobody copies numbers by hand.
- The agent sets the start from the numbers the craft knows, such as those of [Jump Feel](jump-feel.md), and the director turns from there.
- Only a feel at work has a panel. Once its values hold, the panel goes.

## The Remark

- One key the game does not use stops the game and opens a line for the remark.
- The picture, the place, the build and the values of the panel go along by themselves.
- The game goes on where it stopped.
- The remark lands word for word where the project keeps what comes out of play ([Playtest Files](../records/playtest-files.md)).

## The Check

- Neither the panel nor the key is in the build that ships. The check on that build presses the key of each, and nothing opens ([Checks Run The Shipped Build](checks-run-the-shipped-build.md)).

## Related

- [How Much Is Answered In Steps](../behavior/how-much-is-answered-in-steps.md)
- [An Interactive Part Is Judged Live](../ui/an-interactive-part-is-judged-live.md)
- [A Playtest Asks One Question](a-playtest-asks-one-question.md)
- [Combat Feel](combat-feel.md)
- [Jump Feel](jump-feel.md)
