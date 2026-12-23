import type { Plugin } from 'vite';

const SIDEBAR_ITEM: string = 'VPSidebarItem.vue';
const LINKS: string = '<div v-if="item.items && item.items.length" class="items">';
const OPEN_LINKS: string = '<div v-if="item.items && item.items.length && !collapsed" class="items">';

// Renders a closed folder's links once the folder is opened. The default theme writes every link of the sidebar
// into every page, so a build grows with the square of its pages (VitePress Wiki, A Large Wiki).
export function closedFolders(): Plugin {
  return {
    name: 'closed-folders',
    enforce: 'pre',
    transform(code: string, id: string): string | undefined {
      if (!id.split('?')[0].endsWith(SIDEBAR_ITEM) || id.includes('?')) {
        return undefined;
      }
      if (!code.includes(LINKS)) {
        throw new Error(`wiki: ${SIDEBAR_ITEM} of the theme changed, so closed folders would be written into every page again. Match its list of links in .vitepress/closed-folders.ts`);
      }
      return code.replace(LINKS, OPEN_LINKS);
    },
  };
}
