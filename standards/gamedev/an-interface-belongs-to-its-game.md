# An Interface Belongs To Its Game

Relevant for: a game with a HUD or menus.

A game's menus, bars and numbers take their material, their shapes and their letters from its world, and still read at a glance. Whether a number stands in the world or on the screen is a second question, asked of each number.

## Why

A dark panel with a gradient and a thin border fits any product, so it belongs to none. An interface turned wholly into objects has the opposite fault: pretty, and slow to read.

## Made Of The World

- The interface is made of something its world has, such as a train ticket, a gauge or a stitched label, lit the way the scene is.
- Every screen of the game uses the same few materials, drawn from the game's style ([A Few Before Many](../behavior/a-few-before-many.md)).
- Rounded corners stay ([No Hard Edges](game-design-laws-ui.md#no-hard-edges)). What gives a panel away as anybody's is its default color, its gradient and its lettering.
- No texture lies under small letters, and every text still fits at its largest size and in the longest language.

## On The Screen Or In The World

- A study of four kinds of display in a plain shooter, with 20 to 24 people in each test, found no place that is best for everything:

| What is shown | Where it worked best |
| --- | --- |
| Ammunition | in the world, as a number at the weapon |
| Health | on the screen |
| The weapon in hand | both, the weapon itself and an icon |
| The way | a line on the ground, with a small map close behind |

- The table is a start, and each number is tried in the game. A line on the ground guides the player by the hand, so the laws leave it out ([No Yellow Paint](game-design-laws-guidance.md#no-yellow-paint)).
- An object in the world is used where it is readable from every place the player needs it, and answers at once. A watch that has to be raised or a map that unfolds costs its time at every look.
- Where the two pull apart, what fits the game comes before where it stands.

Rests on: [Processing Fluency](../psychology/processing-fluency.md).

## The Check

- Somebody sees three interfaces with the game's picture taken out, and says which one belongs to this game.
- Each number is read right from a capture shown for one second.

## Sources

- [An Empirical Comparison Of First-Person Shooter Information Displays](https://www.yorku.ca/mack/ec2018.html), Peacocke, Teather, Carette, MacKenzie and McArthur, 2018, Entertainment Computing 26, for the table.
- [Evaluating The Effectiveness Of HUDs And Diegetic Ammo Displays In First-Person Shooter Games](https://www.yorku.ca/mack/ieee_gem2015.html), Peacocke, Teather, Carette and MacKenzie, 2015, on a game's coherence coming first, after Fagerholt and Lorentzon.
- [User Interface Design In Video Games](https://gamedeveloper.com/design/user-interface-design-in-video-games), Anthony Stonehouse, 2014, on objects in the world that are hard to read or slow to answer.
- [Visual Tricks That Make AI Games Look Real](https://x.com/ericdjav/status/2138976034402062694), on an interface made of the world's own stuff.

## Related

- [Game Design Laws: UI](game-design-laws-ui.md)
- [Every Product Is Made To Last](../behavior/every-product-is-made-to-last.md)
- [Own Icons](own-icons.md)
- [Marks For States Differ In Shape](../ui/marks-for-states-differ-in-shape.md)
