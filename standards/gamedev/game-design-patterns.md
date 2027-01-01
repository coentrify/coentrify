# Game Design Patterns

Named patterns a game can use, each with what it does and when it fits: devices proven to work, never all there are. A game uses a pattern where it fits. A law holds everywhere, unless there is a very good reason ([Game Design Laws](game-design-laws.md)).

## Why

A named pattern is reused on purpose and recognized when it comes up, so it never has to be invented again.

## Parts

- [Game Design Patterns: Choices](game-design-patterns-choices.md) - One Of Three, Counters In A Circle, and One Resource, Two Uses
- [Game Design Patterns: Pace](game-design-patterns-pace.md) - Peaks And Rests and The Closing Space
- [Game Design Patterns: Skill](game-design-patterns-skill.md) - The Perfect Window, Combo, Race Your Own Best and The Quick Retry
- [Game Design Patterns: Stakes](game-design-patterns-stakes.md) - Risk Beside Reward, Press Your Luck, Power Spike and The Comeback
- [Game Design Patterns: Systems](game-design-patterns-systems.md) - Parts That Work Together, A Tool That Opens The World and Rules That Meet

## No-Gear Level

A No-Gear level takes the player's gear away for a while: the tools, the money, the places, the network. The player plays the core loop again from nothing, in a limited place.

- A No-Gear level is an intermezzo, a disruption in the middle of the game, never the end game.
- The loop the player knows carries a No-Gear level, so nothing new has to be taught: the player proves the skill without the gear.
- The loss answers something the player did, such as getting caught, never a twist out of nothing ([Fair Surprise](game-design-laws-world.md#fair-surprise)).
- A No-Gear level ends with the gear coming back, which makes what was built feel earned a second time ([Earned Progress](game-design-laws-progress.md#earned-progress)).
- At a game's start, the sibling of a No-Gear level is the opening Taste Of Power ([Game Flavors: Opening](game-flavors-opening.md#taste-of-power)).

Rests on: [Effort And The IKEA Effect](../psychology/effort-and-the-ikea-effect.md).

## The Fall

Well into the game, the player loses what they built, and builds it again by playing. The Fall is the No-Gear level's harder sibling: the gear does not come back, and the rebuild is the point.

- The loss answers something the player did, or a turn the story set up ([Fair Surprise](game-design-laws-world.md#fair-surprise)). The Fall comes in the middle, never at the very start or the end: at the start, it is the opening Taste Of Power ([Game Flavors: Opening](game-flavors-opening.md#taste-of-power)).
- The rebuild is quicker and cheaper than the first climb: what the player knows carries over, and shortcuts open, so it never feels like a do-over punishment.
- Something small survives, a keepsake or one ally, and what the game needs comes back ([No Softlock](game-design-laws-progress.md#no-softlock)).
- The second climb runs in a slightly changed situation, recognizably the same, and can turn out better than the first.
- Chosen, a fall is prestige or new game plus: the player gives up what they built for a lasting edge ([Start And End](game-design-laws-progress.md#start-and-end)).
- The Fall is the central crisis of Rags To Riches ([Game Flavors: Basic Plot](game-flavors-plot.md)), and it often takes an empire or allies ([Game Flavors: Power](game-flavors-power.md)).

Rests on: [Effort And The IKEA Effect](../psychology/effort-and-the-ikea-effect.md), [Loss Aversion](../psychology/loss-aversion.md), [Memory Reconsolidation](../psychology/memory-reconsolidation.md).

## Kishōtenketsu Level

A level built in four beats around one idea, after the old four-part form: introduce it, develop it, twist it, conclude it. A Kishōtenketsu level is [Adopt, Repeat, Confirm](game-design-laws-guidance.md#adopt-repeat-confirm-arc) inside one level.

- Ki introduces the idea in a safe spot, where nothing can go wrong.
- Shō develops the idea, a little harder.
- Ten twists the idea, used in a way the player did not see coming, and still answering the idea ([Fair Surprise](game-design-laws-world.md#fair-surprise)).
- Ketsu concludes the idea with a last flourish, and the idea is retired. The next level brings a new idea.
- One new idea per level, so each one lands. The story's own four-part form is in [Game Flavors: Story Structure](game-flavors-story-structure.md).

Rests on: [Cognitive Load](../psychology/cognitive-load.md), [Memory Reconsolidation](../psychology/memory-reconsolidation.md), [Retrieval Practice](../psychology/retrieval-practice.md).

## Juice

Every action gets generous feedback across the senses at once: a squash and stretch, a sound, a burst of particles, a nudge of the screen, so it feels alive and good to do ([Every Sense Carries It](game-design-laws-ui.md#every-sense-carries-it)).

- Every input answers at once, and the feedback plays around the action, never in front of it, so the action stays instant ([Alive World, Static Actions](game-design-laws-ui.md#alive-world-static-actions)).
- The feedback's strength follows what matters: a small action gets a small answer, a big one a big answer.
- The feedback follows the tone and stays in harmony with the rest, so it never turns a serious or a calm game into a circus ([In Harmony](game-design-laws-own-style.md#in-harmony), [Game Flavors: Tone](game-flavors-tone.md)).
- The feedback has a top: past it, more makes the game worse to play, as bad as none. The top is found by turning the feedback past what feels right, and back.
- A nudge of the screen moves a visual offset of the camera alone, never the aim, the collision or the camera's follow.
- One trauma value drives the nudge: each hit raises it, and it fades back to nothing within about a second.
- The picture never flashes more than three times in any second, by default ([Visual Effects](visual-effects.md#flashes)). A setting tones shake and flashes down further.

Rests on: [Rewards And Feedback](../psychology/rewards-and-feedback.md), [Response Time Limits](../psychology/response-time-limits.md), [Juiciness](../psychology/juiciness.md).

## Hitstop And Impact Frame

A hit that lands is held for a beat, so its weight reads in time as well as in sight ([Juice](#juice)).

- Hitstop: as a hit lands, the attacker and the target freeze for a few frames, while the sound and the screen's nudge play on.
- The hold's length says what kind of blow it was. Up to about 50 milliseconds, it reads as one clean blow. Longer, the target seems to stick for a beat before it goes, which suits a heavy blow, and up to a fifth of a second the blow is still seen as the cause.
- Impact frame: the frame of contact is drawn apart for a frame or two, such as a flash, a stark silhouette, a smear or a burst, so the eye catches the moment.
- The hold follows the hit: a light jab gets a frame or two, a finishing blow a longer hold, and a miss gets none.
- Holds have a limit per second, and rapid fire gets none, since many short holds read as a game that stutters.
- The hold comes after the hit lands, so the action itself stays instant, and an input during the hold is buffered and acted on as the game moves again ([Coyote Time And Input Buffer](#coyote-time-and-input-buffer)).
- A setting tones down the flashes of an impact frame for the players who need it, as with Juice.

Rests on: [Rewards And Feedback](../psychology/rewards-and-feedback.md), [Response Time Limits](../psychology/response-time-limits.md), [Perceived Causality](../psychology/perceived-causality.md).

## Coyote Time And Input Buffer

Small, invisible windows of forgiveness, so the game does what the player meant ([Bands, Not Bullseyes](game-design-laws-progress.md#bands-not-bullseyes)).

- Coyote time: for a moment after running off a ledge, a jump still counts.
- An input buffer: a press a moment too early is remembered, and acted on as soon as it can be.
- The windows' relatives: a jump that clips a corner is nudged over it, and the player's hitbox is generous while an enemy's stays exact. A jump's full set of corrections, with its numbers, is in [Jump Feel](jump-feel.md), and an aim's in [Aim Feel](aim-feel.md).
- The windows stay invisible, and identical for every player in a competitive game. The windows are sized by playtest, from a start of about 0.1 to 0.15 s for coyote time and about 0.1 s for the buffer.
- A window is used once: a jump uses up its coyote time, and a buffered press is acted on once.
- The player can still fail. Forgiveness that never lets a move miss plays the game for the player, and a game beaten with the controller down is a film ([Full Control](game-design-laws-experience.md#full-control)).

Rests on: [Controllability](../psychology/controllability.md), [Fitts's Law](../psychology/fitts-law.md).

## Invincibility Frames

A brief safety after a hit, so one danger costs one hit, and the player gets a moment to recover ([Coyote Time And Input Buffer](#coyote-time-and-input-buffer)).

- After a hit, the character ignores further damage for a short window, often half a second to a second, sized by playtest.
- The protection is shown, such as a blink or a tint, and the damage system enforces it on its own. A blink alone protects nothing.
- A single attack lands once on each target, apart from the target's window, so one swing never hits twice.
- The game decides which damage the window ignores, such as a fall into a pit that still counts.

Rests on: [Controllability](../psychology/controllability.md), [Loss Aversion](../psychology/loss-aversion.md).

## Acceleration And Friction

Speed builds up and bleeds off over a moment, so a character's movement has weight, and the player still steers it precisely.

- The velocity moves toward the input's speed by a set amount per second, with its own rates on the ground, in the air and for a reversal, which together are the character's movement feel.
- The response starts on the frame the input arrives, and only its speed builds, so the input still feels instant ([Alive World, Static Actions](game-design-laws-ui.md#alive-world-static-actions)).
- The rates are tuned by playtest, on reversals, in the air and on slopes, at several frame rates ([Smooth At Any Frame Rate](game-design-laws-quality.md#smooth-at-any-frame-rate)).

Rests on: [Controllability](../psychology/controllability.md), [Presence](../psychology/presence.md), [Pseudo-Haptic Feedback](../psychology/pseudo-haptic-feedback.md).

## Easing

A motion the world makes, with a known start, end and length, follows a curve: it eases out of its start, into its end, or overshoots and settles, so it reads as natural ([Alive World, Static Actions](game-design-laws-ui.md#alive-world-static-actions)).

- The curve follows the motion's character: a panel eases into place, a reward pops with an overshoot, and a heavy door starts slowly.
- An action the player makes stays instant, and only what the world does around it eases.
- A target that keeps moving takes a follow that reacts to it, in place of a fixed curve.
- A value with a hard bound, such as a health bar, never overshoots it.

Rests on: [Processing Fluency](../psychology/processing-fluency.md).

## Camera Deadzone

The player moves first, and the camera follows. Inside a box in the middle of the screen the camera stands still, and it moves only as far as the player pushes past the box's edge.

- Small movements leave the view calm, and a run carries the camera along.
- A small look-ahead in the direction of movement shows more of where the player is going.
- The camera stays within the level's bounds, and never shows past its edges.
- A camera that smooths its follow keeps its target apart from its lagging position, so it never swings back and forth at the box's edge.

Rests on: [Cognitive Load](../psychology/cognitive-load.md), [Controllability](../psychology/controllability.md).

## Hidden Mercy

Small hidden tricks tilt a tense moment toward the player, so a narrow escape feels earned. The mercy stays unseen, since a trick the player sees feels like cheating. Mercy belongs to the design and is never a setting, and a little of it goes a long way.

- The last part of the health bar holds more than it shows, such as 30% of the health behind the last 15% of the bar.
- A hit that would kill a player on very low health grants a moment of invulnerability instead.
- A limit that runs out leaves a last moment for what the player already began. A diver's air reaches zero, the screen darkens, the body still drifts up from its last stroke, and it breaks the surface alive.
- An enemy's first shot misses, and strikes where the player sees it, so the player gets a moment to react, and an enemy close by aims and hits less.
- An enemy off screen, or behind the player's back, holds or slows its attack.
- The player's last bullet in a fight does extra damage, so a fight is more often won by a hair.
- A chase eases after deaths in a row: the pursuers lose a sense at each respawn, and grow fewer if the player keeps dying.
- Mercy works on the danger, never on the player's own hand: no blow lands and no jump is made that the player visibly missed.
- In a competitive game, mercy holds the same for every player.
- Each trick is a lie that forgives, and is written out as one in the game's laws doc ([Odds Are True](game-design-laws-values.md#odds-are-true)).
- A number the player is told, such as health in figures, stays true. Only a bar or a picture may hold more than it shows, and a zero that is true need not be the end yet.

Rests on: [Autonomy, Competence And Relatedness](../psychology/autonomy-competence-and-relatedness.md), [Loss Aversion](../psychology/loss-aversion.md), [The Sense Of Agency](../psychology/the-sense-of-agency.md), [Suspense](../psychology/suspense.md).

## Pity Timer

Bad luck protection for a random reward: each miss raises the chance of the next, so a cruel streak cannot happen. A pity timer makes chance livable over a long game ([Game Flavors: Kind Of Play](game-flavors-kind-of-play.md#chance)).

- The chance grows with every miss and resets on a hit, or the reward comes by a set number of tries at the latest.
- Shown, a pity timer turns the gamble into a countdown ([Know What Is Coming](game-design-laws-progress.md#know-what-is-coming)). Shown is the default. Hidden, a pity timer is a lie that forgives, and is explained as one ([Odds Are True](game-design-laws-values.md#odds-are-true)).
- A pity timer softens chance and never feeds a slot machine: never with real money, and compulsion is always weighed. A pity timer in a paid gacha is exactly what the Values laws rule out ([No Real Money In Play](game-design-laws-values.md#no-real-money-in-play), [Compulsion Is Considered](game-design-laws-values.md#compulsion-is-considered)).

Rests on: [Variable Reward Schedules](../psychology/variable-reward-schedules.md), [Loss Aversion](../psychology/loss-aversion.md).

## Chekhov's Gun

What the game shows with weight early pays off later, and what pays off later was shown before, so a payoff reads as fair afterward ([Fair Surprise](game-design-laws-world.md#fair-surprise)).

- An object, a character, a skill or a place shown with emphasis comes back with meaning. In a game the gun can be a mechanic: a skill learned in the first hour is the key to the last fight.
- Weight makes the promise: only what the game lingers on owes a payoff, and a gun that never fires is a broken promise.
- At its best a gun hides in plain sight: it reads as an odd detail, a small break in the harmony, until the payoff ties it back in ([In Harmony](game-design-laws-own-style.md#in-harmony)).
- A plant that is too plain gives the twist away. Clues are guns too ([Game Flavors: Reveal](game-flavors-reveal.md)).
- A hidden name is the gun at the scale of a word: the name is the plant, and the reveal pays it off ([Game Flavors: Naming](game-flavors-naming.md#telling-names)).

Rests on: [Curiosity As An Information Gap](../psychology/curiosity-as-an-information-gap.md), [Reward Prediction Error](../psychology/reward-prediction-error.md).

## Breadcrumbs

Small rewards along the intended path lead the player on without a marker: a trail of coins, a glint, a pickup around the corner.

- A crumb invites and never commands. A crumb is a small reward the world would plausibly hold, never a sign that does the player's thinking ([No Yellow Paint](game-design-laws-guidance.md#no-yellow-paint)).
- Crumbs gather where the path matters, and thin out where the player should roam freely.
- A trail that draws a jump in the air follows a jump that was recorded, so whoever follows it lands.
- A trail can lead off the path to a secret ([Exploration Is Rewarded](game-design-laws-experience.md#exploration-is-rewarded)).
- Crumbs supplement the landmarks and never replace them ([Wayfinding](wayfinding.md)). Too many crumbs turn the world into a theme-park ride.

Rests on: [The Goal Gradient](../psychology/the-goal-gradient.md), [Rewards And Feedback](../psychology/rewards-and-feedback.md).

## The Body Tells The Story

The character's body changes with what the player does: stronger with strength, scarred by battles, older over the years, marked by their deeds. The changes are gradual and they last ([The World Reacts](game-design-laws-world.md#the-world-reacts), [Lasting Impact](game-design-laws-progress.md#lasting-impact)).

- A change follows what the player meant, never a side effect of a play style or of a deed the game judged flat. A scar the player can only avoid by always blocking forces one way to play ([Full Control](game-design-laws-experience.md#full-control)).
- Others react to the look, as part of the public face ([Game Flavors: Morality](game-flavors-morality.md#layered-reputation)).
- The body stays the player's own: gear or a setting keeps a look the player chose ([Make Yourself](game-design-laws-story.md#make-yourself)).
- Each state of the body is a state its asset holds ([Asset Traits](asset-traits.md)).

Rests on: [Avatar Identification](../psychology/avatar-identification.md), [Effort And The IKEA Effect](../psychology/effort-and-the-ikea-effect.md).

## Ma

Ma (間), from Japanese art, is a designed pause: an interval between moments of intensity that gives them their shape. The player does little, and the moment still holds what came before and what is coming. Ma is an aesthetic concept more than a finding or a law, so a game uses it as a choice of style.

- The pause is placed on purpose and charged, never a moment of what now ([Always Something To Do](game-design-laws-experience.md#always-something-to-do)).
- The world keeps breathing through the pause, so it never reads as a frozen screen ([Alive World, Static Actions](game-design-laws-ui.md#alive-world-static-actions)).
- Ma is the rest in the groove ([Cadence](game-design-laws-progress.md#cadence)), and it gives the sparse its meaning ([Contrast](game-design-laws-world.md#contrast)).
- Where the player can step away, the pause doubles as a natural break ([Natural Breaks](game-design-laws-experience.md#natural-breaks)).

Rests on, as the nearest findings: [Hedonic Adaptation](../psychology/hedonic-adaptation.md), [Habituation](../psychology/habituation.md), [Attention Restoration](../psychology/attention-restoration.md).

## Related

- [Game Design Laws](game-design-laws.md)
- [Game Design Laws: Experience](game-design-laws-experience.md)
- [Game Design Laws: Progress](game-design-laws-progress.md)
- [Game Design Laws: World](game-design-laws-world.md)
