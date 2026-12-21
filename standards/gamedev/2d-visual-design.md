# 2D Visual Design

The visual rules a drawn scene gets wrong on the first try. A project's visual checklist points here, so a ticket's Visual Quality only adds what is its own ([Ticket Template](../tickets-workflow/ticket-template.md)).

## Why

A scene lands right the first time, without a round of feedback.

## Perspective

- A scene keeps one projection, and every object is drawn in it. A top-down, isometric or side-on scene has no vanishing point, and its parallel lines stay parallel.
- The rules on vanishing points hold for a scene in linear perspective: one horizon and its vanishing points for every object.
- Verticals stay vertical, and the top and bottom edges of a standing object run to the vanishing point, never tilted on their own.
- A space seen inside another, such as a room through a doorway, takes the outer room's vanishing point.
- Repeated elements in depth (lights, tiles, a ceiling grid) shrink and converge together, their lines meeting in one point.
- A pattern on a floor or a ceiling is foreshortened with its surface.
- The check before landing: the lines of the scene's projection drawn over a capture, every edge tested against them.

## Layered Figures

- A layered drawing sets its draw order per view: front, side, back and top each have their own.
- A part that wraps the body or hangs from the head, such as hair, a strap or a tie, names in which view it lies over and under which layer.
- A review of a layered drawing checks the order in every view, never the front's alone.

## Related

- [Depth Cues](depth-cues.md)
- [Work Tracking](../tickets-workflow/work-tracking.md)
- [Review Every Capture Before Reporting](../behavior/review-every-capture-before-reporting.md)
- [Pixel-Perfect Design Check](../ui/pixel-perfect-design-check.md)
