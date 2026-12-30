# Steam Store Assets

Every image the Steam store and the Steam library show, at the exact size Steamworks takes, kept as one store pack the Steam Store Pack Check reads.

## Why

Steamworks refuses an image off its size, and a pack made once from the table is uploaded in one sitting.

## Sizes

The table follows the Steamworks graphical assets pages ([Steamworks: Graphical Assets](https://partner.steamgames.com/doc/store/assets)). The Steam Store Pack Check reads this table.

| Asset | File | Size | Format | Required |
|---|---|---|---|---|
| Header Capsule | `header-capsule.png` | 920x430 | PNG | yes |
| Small Capsule | `small-capsule.png` | 462x174 | PNG | yes |
| Main Capsule | `main-capsule.png` | 1232x706 | PNG | yes |
| Vertical Capsule | `vertical-capsule.png` | 748x896 | PNG | yes |
| Page Background | `page-background.png` | 1438x810 | PNG | no |
| Screenshot | `screenshot-*.png` | at least 1920x1080, 16:9, at least 5 | PNG | yes |
| Library Capsule | `library-capsule.png` | 600x900 | PNG | yes |
| Library Header | `library-header.png` | 920x430 | PNG | yes |
| Library Hero | `library-hero.png` | 3840x1240 | PNG | yes |
| Library Logo | `library-logo.png` | 1280 wide or 720 tall | PNG | yes |
| App Icon | `app-icon.jpg` | 184x184 | JPG | yes |
| Shortcut Icon | `shortcut-icon.png` | 256x256 | PNG | yes |

## Content

- A capsule shows the game's name, legible at the small capsule's size.
- The library hero holds no text, since the library logo stands over it.
- The library logo is the logotype alone, on a transparent background.
- The page background is subtle artwork, never bright.
- Screenshots show play, and at least four are fit for all ages.

## The Store Pack

- The pack is one folder, its path in `storePack` in `steam.json`, `steam/store-pack` when left out.
- Each file takes its name from the table.
- A `README.md` in the pack lists the upload steps in the order Steamworks asks for them: the store capsules, the screenshots, the library assets, then the icons.
- A contact sheet, `contact-sheet.png`, shows every file of the pack at once, for the director to judge the set as a whole.
- The source files the pack is exported from stay beside the game's other art, never in the pack.

## The Check

- The Steam Store Pack Check, a base script in the tools, refuses a missing required file, a file off its size or format, and fewer screenshots than the table asks for ([Steam Store Pack Check](../../tools/specs/steam-store-pack-check.md)).
- Somebody who does not know the game sees the small capsule for five seconds and names one thing they would do in the game.
- The screenshots lie among those of other games of the kind, with every name covered, and somebody new to them picks out the ones that belong together.
- The library assets show in the Steam client only once the store page is published, so they are judged on the contact sheet first.

## Related

- [Launch Strategy](../gamedev/launch-strategy.md)
- [Steam Tags](steam-tags.md)
