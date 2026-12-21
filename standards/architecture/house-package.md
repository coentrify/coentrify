# House Package

What several projects of one person, studio or company share, such as a logo, a taste or a business rule, lives in one versioned package that each project installs: the house package. Making one is a suggestion, worth it from the second project on.

## Why

A logo passed around as a file is a different logo in every project within a year. A page on an intranet reaches no agent. A package reaches every project, every agent and every build the same way, and says which version each one holds.

## The Layers

- Coentrify holds how anyone works well.
- The house package holds what all projects of the house share.
- The project holds what makes it that project.
- The nearer layer wins: a project may depart from the house, with its reason in the project's decisions ([Adopt, Configure, Override](adopt-configure-override.md)).
- What goes in which layer, and in which folder, is in [House Package: What Goes Where](house-package-what-goes-where.md).

## Setting It Up

- The package is a repository of its own with a `package.json`, private unless its owner decides otherwise. A private one installs from its git address or from a private registry.
- The first version holds only what two projects already share, taken from the better of the two ([A Few Before Many](../behavior/a-few-before-many.md)).
- `house.md` at its root is the way in: who the house is in a few lines, and a line per part with its link.
- Each project installs the package as a dev dependency at an exact version, and its entry point imports `house.md` from `node_modules`, beside the index of its standards.
- An agent reads `house.md` and opens only the part its work touches, such as the taste for a kind of thing.

## Using It

- Text is read where it is installed, and never copied into a project.
- A file a build needs inside the project, such as a logo in a game engine's folder, is brought in by a script of the package. npm runs a project's own `postinstall` on a plain `npm install` and skips it when a package is installed by name, so the script is also run by name after each new version.
- A check in the project's hooks compares each copy with the package, so an old copy fails, and so does one changed by hand.
- Code, such as shared components, is a package of its own that the house package names, since code is released at its own pace.

## Keeping It

- A change is made in the house package, never in a project's copy, and gets a version and a line in its changelog.
- A project takes a new version on purpose, sees what changed, and runs its checks and captures.
- What a second project turns out to share moves up into the house. What only one project uses moves back down.
- What would help any house is filed with coentrify, without a trace of whose it was ([File A Change With Coentrify](../behavior/file-a-change-with-coentrify.md)).
- In a company, each part names its owner, who decides on a change to it.
- A secret, such as a key or a password, is never in the package, private or not ([Keep Secrets Away From Agents](../security/keep-secrets-away-from-agents.md)).

## Related

- [Adopt, Configure, Override](adopt-configure-override.md)
- [Converge Only Once Proven](converge-only-once-proven.md)
- [Concepts Come Before The Design: The Pick](../behavior/concepts-come-before-the-design-the-pick.md)
