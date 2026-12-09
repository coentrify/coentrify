# Review Every Capture Before Reporting

Look at each capture the pipeline produced before the report, and check it against the states list and the last feedback from testers. A capture that shows a regression is a finding.

## Why

A capture is proof, so it is checked before the director sees it.

## How To Apply

- After a capture run, read every new image and compare it with the previous set of the same state.
- Fix what regressed before committing, or file it and say so.
- Look at what a capture shows, not only whether it matches: seeded names, colors, icons and every new image get the question "what does this shape remind you of?" A doubtful default goes to the director as a question.
- Name in the review what a picture shows (which scenario, which record, which state) before it goes on a page, and check that it matches its caption and line. A conductor reviews the captures the director is shown the same way, never trusting a path name, and hands any wider second sweep to a review subagent.
- A proof is reviewed in the file the director is given. Another run's capture, such as a clip stepped a frame at a time, says nothing of the proof.
- A motion is reviewed in every frame from its start to its end. Frames seconds apart show no motion.
- A change to a part is reviewed in close-ups of that part and of each part beside it, through every motion that moves it, beside its reference.
- Stills of the whole, at moments the builder picked, never stand in for the close-ups of a changed part.
- A reference is an image, set beside the capture in one still at the same view and scale. A written description or a set of numbers never stands in for it.
- A still that sets several captures or references side by side names each in the picture itself: the thing, the view, before or after, the variant, and example for a reference, legible once the chat shrinks the still.
- Such a still is composed by code from a sheet of named rows and columns, which refuses a row or a column without a name: `node node_modules/coentrify/src/tools/scripts/capture-sheet.mjs <sheet.json> <out.png>`.
- A fix to a local shading patch, such as a light patch, a dark band or a crease, is also judged with a numeric probe beside the stills: the surface's offset and its normals' deviation per region, before and after. A toon or banded light hides a gradual change and exaggerates a small bump.
- A build warning at the close, such as a crossed size budget, counts as a finding of the capture pass: it is fixed or filed before the release, never carried as "clean".
- Every oddity a capture shows is written down before it is judged.
- An oddity passes only on a reason checked against its reference, and the review names the check. Every other oddity goes back to its builder, or to the director as a doubt with its still.
- A review calls no part fine that it did not check, and judges a changed part whole, never only the symptom its ticket names.
- A detail agreed at an earlier stage, such as a sheet, is checked again against its original reference, never passed on the agreement. The stage in between is itself one reading of the reference, and its flaws show more in a later stage's closer views ([Design By Decomposition](design-by-decomposition.md#part-2-make)).
- A 3D model is reviewed by the sweeps of [3D Model Review](../gamedev/3d-model-review.md).
- Keep the list of states the captures cover next to the captures.

## Related

- [Pixel-Perfect Design Check](../ui/pixel-perfect-design-check.md)
- [Always Verify Before Reporting Done](always-verify-before-reporting-done.md)
- [Reels And Video Proof](../reporting/reels-and-video-proof.md)
