# A Group Of Enemies Has Roles

Relevant for: a game whose enemies fight the player in groups.

A group seems to think together once each member has one simple job, the jobs differ, and the player hears them talk.

## Why

Enemies that all pick the best plan pick the same one, and come in a row. A few plain jobs that differ close in from every side.

## One Job Each

- A job is one rule that fits on a line. Of Pac-Man's four ghosts, one heads for the player, one for a spot ahead, one for a spot set by the first, and one turns away up close.
- A job for one alone is asked for and handed back. The best placed gets it, such as by the shortest way around.
- Somebody always threatens the player, so the others can take cover or go around.
- The pressure comes in waves: after a while all of them draw back, and the player breathes.

## Around And Pinned

- One goes around while the others keep the player busy.
- A way through the middle of the fight costs more in the pathfinding, so the path swings wide by itself. The cost follows the line of the whole fight, since one that follows the player's view changes the way with every frame.
- Shots that pin the player down go at the gaps the player could shoot or leave through, never at the wall in between (suppressive fire). The pause between two bursts is long enough to run in.
- Somebody moves while the shots fall, or pinning is only waiting.

## Taking Turns

- Only a few attack at once ([The Crowd](combat-feel.md#the-crowd)). An enemy in front of the player may take the turn of one out of view.
- Whoever waits keeps moving: a step around, a shout, a better spot. Enemies that stand and watch give the turns away.

## A Leader And A Friend

- A leader is known at a glance, by size, color or voice. When the leader falls, the others lose their heads for some seconds, and the chance is there to take.
- A wounded one who calls brings a friend, who cannot shoot while helping. What to do with that moment is the player's choice, and the game says nothing about it.
- Where a death should weigh, they call each other by name, aloud and never over a head.

## The Talk

- One asks and another answers: "Where did he go?" "Behind the truck!" Two voices sound like a group, and one seems to talk to itself.
- The talk is for the player. The game settles the jobs without it, and says aloud only what is so.
- A call for help is followed by somebody who comes. The next enemies of the level will do.

## The Check

- A test puts the player in a place with three ways in, and the group never comes through one alone.
- A log holds who had which job and when, and two at once in a job for one is a fault.

Rests on: [Anthropomorphism](../psychology/anthropomorphism.md), [Limited Attention](../psychology/limited-attention.md).

## Sources

- [The Pac-Man Dossier](https://pacman.holenet.info/), Jamey Pittman, on the ghosts and their waves.
- [Human Enemy AI In The Last Of Us](http://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter34_Human_Enemy_AI_in_The_Last_of_Us.pdf), Travis McIntosh, on jobs and the way around.
- [Killzone's AI](https://www.guerrilla-games.com/media/News/Files/gdce05_killzone_ai.pdf), Arjen Beij and Remco Straatman, 2005, on pinning fire.
- [Cyber Demons](https://www.gamedeveloper.com/design/cyber-demons-the-ai-of-doom-2016-), Tommy Thompson, on turns taken over.
- [Combat Dialogue In F.E.A.R.](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter02_Combat_Dialogue_in_FEAR_The_Illusion_of_Communication.pdf), Jeff Orkin.
- [Enemy Tricks That Outsmart The Player](https://x.com/molodoykiskaeb/status/2139043991522082892).

## Related

- [An Enemy Loses Well](an-enemy-loses-well.md)
- [A Place To Fight In](a-place-to-fight-in.md)
- [Navigation](navigation.md)
