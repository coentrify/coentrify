# The Music Of A Win Grows From One Motif

Relevant for: a game that plays music on a win.

All pieces that play on a win grow from one motif of two to five notes, and the size of the win sets how much of it is heard.

## Why

Pieces made one at a time differ in their instruments and share everything else. The player then hears that something was won, and never what.

## The Set First

- The wins are listed first, from the smallest and most frequent to the largest and rarest. The list says which get music at all, and a win that took no effort gets a sound at most.
- The motif comes from the game's own theme, where the game has one.
- A larger win plays more of the motif: more notes, more voices, more time and a stronger ending. A win with more to come after it keeps some tension ([Tension](the-music-of-a-win-keeps-some-tension.md), [The Chords](the-music-of-a-win-grows-from-one-motif-the-chords.md)).
- The smallest win is the shortest and the softest, since it is heard the most, and it varies a little each time ([Soft Sound](game-design-laws-experience.md#soft-sound)).
- Where two pieces would play at once, the larger one plays alone.

## The Rhythm

- Each size of win has its own rhythm, with its own number of notes. Two pieces in one rhythm get mixed up, even on different instruments.
- Two notes suit a small thing that comes often. Short, short, long suits a thing finished. A call and its answer suits a large win, with the reward shown on the answer.
- The first note is a little louder and the last a little longer, so the piece sounds whole.
- The rhythms are tapped on a table, and each win is known without a pitch.

## Over The Music That Plays

- The page of the game's music names the key and the tempo of each track.
- A piece played over a track is in the track's key, or in one that shares most of its notes. Where the key is not known, the piece starts and ends on sounds without a pitch, such as a drum or a cymbal.
- The piece runs at the track's tempo, or at half or double of it, and the track steps back while it plays.
- Words and numbers on the screen come up on the beats of the piece, so its cue times are kept with the file.

## The Check

- A script compares the onset times of the pieces, and fails where two share a rhythm.
- A script compares the cue times with the notes in the file, and with the frames of a recording where the words come up. A planted shift of 100 ms has to fail.
- The director hears the set in one go, smallest to largest, before any piece is used. An agent never says that a piece sounds good ([Sounds Are Found Before They Are Made](sounds-are-found-before-they-are-made.md#picking)).

## Example

In a fishing game, a bite is two taps, a landed fish plays short, short, long, and a won contest plays a call of five notes with an answer of two.

## Sources

- [Earcon Guidelines](https://www.dcs.gla.ac.uk/~stephen/earcon_guidelines.shtml), Brewster and others, on the number of notes, the first and last note, and families of short signals.
- [Variation And Fragmentation In Game Music](https://gamedeveloper.com/audio/variation-and-fragmentation-in-game-music-game-composers-and-the-importance-of-themes-pt-3-), Phillips, on a theme cut to five notes for the game's most used stinger.
- That the scaling pleases players, which rhythm suits which win, and the rule on tempo are argued. No source was found.

## Related

- [The Music Of A Win Grows From One Motif: The Chords](the-music-of-a-win-grows-from-one-motif-the-chords.md)
- [Game Flavors: Music](game-flavors-music.md)
- [Measure Sound, Never Guess](measure-sound-never-guess.md)
- [Audio Terms](gamedev-craft-terms.md#audio)
