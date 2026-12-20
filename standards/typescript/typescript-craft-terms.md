# TypeScript Craft Terms

The established terms of the crafts the typescript standards cover, a line each, so a brief names a technique by its term ([Craft Terms](../docs/craft-terms.md)).

## Why

A craft's term points the model at a technique it knows, with its pitfalls and fixes, where a plain description invites a reinvention.

## Topics

- [Constants](#constants) - named values in place of literals
- [Modules](#modules) - how files export and import
- [Type Safety](#type-safety) - types the compiler can trust

## Constants

- `as const` - an assertion that keeps a literal's narrowest type and makes it read-only
- const object pattern - an `as const` object with a union type derived from its values, used in place of `enum`
- literal type - a type of one exact value, such as `'loaded'`
- magic number - an unnamed literal whose meaning only its context tells
- named constant - a literal hoisted into a binding whose name carries its meaning

## Modules

- barrel file - an `index.ts` that re-exports a folder's public symbols
- circular dependency - modules that import each other, directly or through others
- deep import - an import that reaches past a folder's barrel to an inner file
- path alias - a short import path mapped to a folder in the compiler config
- re-export - an export of a symbol defined in another module

## Type Safety

- discriminated union - a union whose members share a literal tag the compiler narrows on
- exhaustiveness check - a `never` branch that fails to compile when a union member is unhandled
- explicit type annotation - a type written on a binding or a return
- narrowing - the compiler refining a type inside a branch that checked it
- non-null assertion - the `!` operator, which tells the compiler a value is not null without checking
- `satisfies` - an operator that checks a value fits a type and keeps its own narrower type
- structural typing - type compatibility by shape, never by declared name
- type assertion - an `as` cast, which tells the compiler a type without checking
- type guard - a function whose `x is T` return narrows its argument
- type inference - the compiler working out a type from its value
- `unknown` - the safe top type, which must be narrowed before use

## Related

- [Craft Terms](../docs/craft-terms.md)
