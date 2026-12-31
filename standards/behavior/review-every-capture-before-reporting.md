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
- A changed part, a reference compared with a capture and a shading fix are reviewed by [Review Every Capture: Close-Ups And References](review-every-capture-close-ups-and-references.md).
- A build warning at the close, such as a crossed size budget, counts as a finding of the capture pass: it is fixed or filed before the release, never carried as "clean".
- Marks that tell states apart are looked at with their colors taken out ([Marks For States Differ In Shape](../ui/marks-for-states-differ-in-shape.md)).
- Every oddity a capture shows is written down before it is judged.
- An oddity passes only on a reason checked against its reference, and the review names the check. Every other oddity goes back to its builder, or to the director as a doubt with its still.
- A review calls no part fine that it did not check, and judges a changed part whole, never only the symptom its ticket names.
- A detail agreed at an earlier stage, such as a sheet, is checked again against its original reference, never passed on the agreement. The stage in between is itself one reading of the reference, and its flaws show more in a later stage's closer views ([Design By Decomposition](design-by-decomposition.md#part-2-make)).
- A 3D model is reviewed by the sweeps of [3D Model Review](../gamedev/3d-model-review.md).
- Keep the list of states the captures cover next to the captures.

## A Picture Named After A State

- A script that saves a picture of a named state, such as an open dialog, asks the product for that state right before it saves. Where the state does not hold, the run fails with the state's name and saves nothing under it.
- One shared function asks and saves, so no script saves a picture without asking.
- The state is read from the product, never from the steps that should lead there, since the way to a state changes and the steps still run green.

## Related

- [Everything On A Screen Earns Its Place](../ui/everything-on-a-screen-earns-its-place.md)
- [Review Every Capture: Close-Ups And References](review-every-capture-close-ups-and-references.md)
- [Pixel-Perfect Design Check](../ui/pixel-perfect-design-check.md)
- [Always Verify Before Reporting Done](always-verify-before-reporting-done.md)
- [Reels And Video Proof](../reporting/reels-and-video-proof.md)
