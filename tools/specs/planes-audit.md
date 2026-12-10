# Planes Audit

A spec for the audit that every model build runs before it saves a model, and that stops on two faces in one plane ([3D Model Review: Build Checks](../../standards/gamedev/3d-model-review-build-checks.md)). Each modeling tool and engine builds a model its own way, so a project builds the audit from this spec in its own stack.

## Parts

- Where It Runs - every model build
- What It Does - the faces it counts and the ones it passes
- The Failure - what it names
- The Check - the cases

## Where It Runs

- Every model build, in a modeling tool or in engine code, hands its triangles to one shared audit before it saves the model.
- The project's asset process names the audit under its build step, and the project's tool tests hold the audit.

## What It Does

- The audit stops the build when two faces overlap in one plane.
- Two triangles count when they face the same way, lie within a tenth of a millimeter of one plane, and share an area of a square millimeter or more, so faces that only touch at an edge pass.
- Faces back to back pass, since neither is seen through the other.
- A face inside another closed part passes, read by a point just in front of the overlap lying inside that part.
- A face on the floor under the model passes.
- A part is a mesh object, or a material of one, so a find reads as two named parts.

## The Failure

- The failure names the model, the two parts and the plane, the rule, and the fix.
- The fix: one face stands proud of the other by the project's offset, or the two parts are joined into one solid.

## The Check

- Two boxes with their fronts in one plane fail, both named, with the plane.
- A box proud by the offset passes, and two boxes touching at an edge pass.
- A box standing on another passes.
- A relief whose backs sink into its ground passes.
- Two pieces of one part overlapping fail as two faces of that part.
- A slanted plane fails.
- An overlap under the least area passes.
- The command exits 1 on a find.
- An engine-side build also audits a probe of two boxes with their fronts in one plane, and fails when the audit passes it, so a build that hands the audit no faces is caught.
