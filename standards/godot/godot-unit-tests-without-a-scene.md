# Godot Unit Tests Without A Scene

A rule that reads data alone lives in a class with no Node, and its unit test runs as a script with no scene.

## Why

Godot offers no obvious unit level, since a test that loads a scene is the default, so a whole-game suite loads the world for 15 seconds to check a rule that is plain data, such as a wave planner's spawn times or a recipe's yield. Run by a script, the same fact checks in about a second.

## How To Apply

- A rule that reads data alone lives in a class with no Node, which the scene's node calls, so the game and the test run the same code.
- The rule's test is a script that extends `SceneTree` and runs with `--headless --script res://tests/<name>_test.gd`, loading no scene and printing a line per fact.
- Where a rule reads the built world, the world writes the data the rule needs to a file, and one whole-game line holds that the file matches the world, so the unit test runs on the kept data.
- A whole-game suite keeps only the lines that need the world.
- Each fact moved to a unit test fails it on a planted fault.

## The Check

- A registry test fails a test script under `tests/` that the suite list does not name.
- The picking runs a class's unit test on a change to the class's files ([Test Design: Run What A Change Reaches](../tests/test-design-run-what-a-change-reaches.md)).

## Related

- [Systems Stand Apart From What Shows Them](../architecture/systems-stand-apart-from-what-shows-them.md)
- [Test Design](../tests/test-design.md)
- [Test Design: A Case Loads What It Looks At](../tests/test-design-a-case-loads-what-it-looks-at.md)
- [Godot Suites On A Fixed Step](godot-suites-on-a-fixed-step.md)
