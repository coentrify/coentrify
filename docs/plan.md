# Plan

Version 0.5.2: a round of filings from using 0.5.1, each brought to the director one by one, the fixes to the base scripts first.

- The main checks close with a summary line, read by exit status, #234 (active)
- A wait never polls a process by pattern, and a gate refuses a loop that does, #235
- A branch lands only with its tickets' Done parts, #236
- Every point of a review round becomes a rule on its highest layer, #237
- Call 0.5.2, its summary saying a project lists the pages archived before the check of the Done part's place, by id, and never moves their Done parts
