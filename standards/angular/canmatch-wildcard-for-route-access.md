# canMatch + Wildcard For Route Access

Route access guards, for logged-in and logged-out gating, use `canMatch`, with a wildcard at the bottom of each subtree.

## Why

A user who opens a link signed out reaches its page after signing in, and a wrong address says so.

## How To Apply

- Use CanMatch in favor of CanActivate in order to allow multiple root redirects.
- Guards stay route-agnostic in the core layer of [App-Shield](../architecture/app-shield.md) - no `Router`, no path strings, no `UrlTree`.
- The route table in the app layer owns all redirect targets.
- Structure `appRoutes` as parallel `canMatch`-gated subtrees (logged-in / logged-out), each ending with a `**` wildcard of its own.
- The logged-out wildcard shows the sign-in page with no redirect, so the address stays, and the app navigates to it again after the sign-in.
- The logged-in wildcard shows a not-found page, never the home page, so a mistyped address is told as one ([Communicate State](../ui/communicate-state.md)).
- `redirectTo: '/'` on a wildcard drops the address the user asked for.
- A `CanActivateFn` returning `false` cancels the in-flight navigation in place: no redirect, no retry, the URL just stops.
- Returning a `UrlTree` works but forces the guard to know the redirect target, which leaks app routing concerns into core.
- With `canMatch`, a `false` skips the route definition during matching and Angular continues to the next match. The `**` wildcard of the subtree the user may enter catches what fell through.

## Related

- [App-Shield](../architecture/app-shield.md)
