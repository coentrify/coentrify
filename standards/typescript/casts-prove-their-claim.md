# Casts Prove Their Claim

A cast, a non-null assertion or a type guard tells the compiler something it cannot check, so each one stands only where the code has proven it.

## Why

A cast that lies switches the type checker off exactly where the value is wrong, and a lying type guard is worse, since every caller trusts its name.

## How To Apply

- An `as` stands only after the value was validated, such as by a schema at the boundary ([Parse At The Boundary](../code/parse-at-the-boundary.md)).
- `satisfies` takes the place of `as` where the value only has to fit a type, with no widening wanted.
- A type guard checks every property its name promises.
- A loose type that forces a `!` is made exact where the value enters, so the `!` goes.
- A cast or a `!` that stays carries its reason ([Escape Hatch Comments](../code/escape-hatch-comments.md)).

## Related

- [Parse At The Boundary](../code/parse-at-the-boundary.md)
- [Escape Hatch Comments](../code/escape-hatch-comments.md)
- [Make Impossible States Unrepresentable](../code/make-impossible-states-unrepresentable.md)
