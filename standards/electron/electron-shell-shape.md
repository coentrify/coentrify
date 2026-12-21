# Electron Shell Shape

An Electron app is a website in a shell. The archive holds the main process, the preload and the Electron package's own dependencies, declared in the app folder's own package file. The browser build sits as plain files under the app's resources, served by the main process itself on a privileged app scheme so the index answers every route. The root package has development dependencies only, since the build is html, css, js and assets.

## Why

The shell stays small: an update replaces the website, and Electron stays.

## How To Apply

- The web framework, such as Angular or Vite, is a build-time tool: bundled into the shell, it drags the whole toolchain into the package and breaks on the next platform. Serving the build from the main process needs no serve package and no dev server in production.
- The main process registers the scheme as standard, secure, with fetch and streams, and answers a request with the file if it exists, with the index for a navigation, and with a 404 for any other missing file.
- The path is decoded and resolved first, and a path outside the website's folder is refused, since an encoded `..%2F` climbs out of it.
- The window keeps context isolation and the sandbox on and gives the page no Node, and a link to another site opens in the system's browser.
- User data lives in an electron store under the user data folder. An environment variable overrides the user data folder so suites and testers never touch real user data.
- The packaged app opens in the window mode the product needs, with a key for the devtools so a tester can read the console. A windowed environment flag exists for the suites.
- A splash can be skipped by a flag for quick starts.
- Keep the shell thin: the app never imports from the shell.

## Related

- [Electron Packaging And Suite](electron-packaging-and-suite.md)
- [Develop Against Mocks](../tooling/develop-against-mocks.md)
