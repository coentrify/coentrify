# Steam Trailers

What Steam does with a game's videos, and what the first one has to be for it.

## Why

Steam cuts the first video up, plays it where the sound may be off, and shows it to people who may give it seconds. A film made for a cinema fails there.

## What Steam Does

- Steam asks for a trailer before a game can be released. No game is released while a video is still converting, which can take hours.
- The first two videos stand before the screenshots, and the rest after them.
- Steam makes a microtrailer out of the first video: six clips of one second each, from different points, in a loop. Nobody can choose the clips.
- Steam warns that a viewer may give a game less than ten seconds, and may hear nothing.
- The thumbnail and the poster are a frame of the video. A frame of the project's own choice replaces them, 1920x1080 as JPG or PNG, with something only this game has in it and no text.

## The First Video

- The first video is play, from the player's view, as Steam strongly recommends. Steam finds the HUD often helps ([Film Flavors](../gamedev/film-flavors.md#view)).
- Any second of the first video can end up in the microtrailer, so black frames, title cards and empty views stay few and short.
- The studio's name and the logos come after the first moment of play.
- What the player does over and over is shown two or three times, and a side activity once, since a single showing can pass for a one-time event ([Derek Lieu, a trailer editor](https://www.derek-lieu.com/blog/2022/11/14/the-rule-of-threes-in-game-trailers)).
- What the first video shows first is something the player can do early, and the minutes of play until then are counted.
- A game with a quiet launch uploads its video of play as the trailer Steam asks for ([Launch Strategy](../gamedev/launch-strategy.md)).
- A cinematic or a story film stands second. Each video gets the category that is true of it, since the store shows it.

## The File

| What | Value |
| --- | --- |
| Size | up to 1920x1080, 16:9 |
| Frame rate | 30 or 29.97, 60 or 59.94 |
| Bit rate | 5,000 Kbps or more |
| Container | MP4, MOV or WMV |
| Codecs | H.264 video, AAC audio |
| Audio | stereo, 44 or 48 kHz |

## The Check

- Six seconds are cut from the video at even points, joined and made as small as the store shows them. Somebody who does not know the game sees them without sound and says what the player does.
- The first ten seconds get the same look.

## Sources

- [Steamworks: Trailers](https://partner.steamgames.com/doc/store/trailer), which changes over time, so it is read again before an upload.

## Related

- [Film Laws](../gamedev/film-laws.md)
- [A Film Is Made In Passes](../gamedev/a-film-is-made-in-passes.md)
- [Steam Store Assets](steam-store-assets.md)
