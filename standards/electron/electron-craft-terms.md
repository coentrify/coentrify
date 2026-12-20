# Electron Craft Terms

The established terms of the crafts the electron standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Packaging](#packaging) - building and shipping the app
- [Shell Architecture](#shell-architecture) - the processes and how the website is served

## Packaging

- asar archive - the archive that holds an Electron app's own code and dependencies
- auto updater - the module that downloads and installs new versions
- code signing - signing a build so an operating system trusts its publisher
- cross-platform build - packages for several platforms built from one machine
- notarization - Apple's scan of a signed Mac build so Gatekeeper opens it
- release checklist - the steps around a build that goes out, such as signing and stripping debug tools
- smoke test - a quick run of the built package that checks it starts and its fonts, icons and store path load

## Shell Architecture

- custom protocol - an app scheme registered by the main process to serve local files
- devtools - the browser's developer tools, opened by a key in the packaged app
- history API fallback - answering every unknown route with the index, so client routing works
- main process - the Node process that creates windows and serves the app
- preload script - a script that runs before the page and exposes a narrow bridge to it
- privileged scheme - a custom protocol registered as standard and secure, with fetch and streams
- renderer process - the browser process that shows the website
- user data folder - the per-user folder for an app's stored data, overridable for tests

## Related

- [Craft Terms](../docs/craft-terms.md)
