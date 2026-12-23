# VitePress Wiki: A Large Wiki

A wiki stays fast to build as it grows, because no page carries the whole sidebar and git is read once. The rest of the wiki is in [VitePress Wiki](vitepress-wiki.md).

## Why

The default theme writes every link of the sidebar into every page, closed folders included. The output grows with the square of the pages: at 720 pages a page weighed 360 KB, and at two thousand more than a megabyte.

## The Sidebar

- A closed folder's links are rendered once the folder is opened. On a wiki of 720 pages this and `metaChunk` took a page from 360 KB to 18 KB and halved the build.
- `metaChunk: true` in the config keeps the site's data in one shared file.
- A small Vite plugin does it, and fails the build once an update of the theme changes the line it matches:

```ts
const LINKS = '<div v-if="item.items && item.items.length" class="items">';

export const closedFolders = () => ({
  name: 'closed-folders',
  enforce: 'pre' as const,
  transform(code: string, id: string) {
    if (!id.endsWith('VPSidebarItem.vue')) return undefined;
    if (!code.includes(LINKS)) throw new Error('wiki: the theme changed, match its list of links again');
    return code.replace(LINKS, LINKS.replace('.length"', '.length && !collapsed"'));
  },
});
```

- A fresh page still opens the folder of the page it shows, checked in a browser after each update of the theme.

## The Dates

- Past about a thousand pages, every page's date and every ticket's landing time are read in one pass of the history, such as one `git log --name-only`, and never by a git process per page, as `lastUpdated` starts.

## The Build

- A build that takes more than a minute is profiled, `node --cpu-prof`, before anybody guesses at the cause.
- A long build prints a line at least every 30 seconds, so no watch ends it as hung.
- A page past 100 KB of HTML with little on it is the sign that the sidebar is back in every page.

## Related

- [Profile Before Optimizing](../gamedev/profile-before-optimizing.md)
- [A Measured Number Is Vetted](../reporting/a-measured-number-is-vetted.md)
