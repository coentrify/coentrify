import { execFileSync } from 'node:child_process';
import { defineConfig } from 'vitepress';
import { closedFolders } from './closed-folders';
import { buildSidebar } from './sidebar';
import { sidebarRefresh } from './sidebar-refresh';
import { headingSlug } from '../tools/scripts/heading-slug.mjs';

const WIKI_PORT: number = 47219;
const WIKI_BASE: string = process.env.WIKI_BASE ?? '/';
const ROOT: string = process.cwd();
const EXCLUDED_FOLDERS: readonly string[] = ['node_modules', 'npm'];
const EXCLUDED_PAGES: readonly string[] = ['CLAUDE.md'];
const SOURCE_URL: string = 'https://github.com/coentrify/coentrify';
const PACKAGE_URL: string = 'https://www.npmjs.com/package/coentrify';
const SHALLOW_FIX: string = 'Clone the full history with its tags: fetch-depth: 0, or git fetch --unshallow --tags before the build';

// A host's shallow clone gives every date the wiki reads from git the head's time, so a build in CI refuses it.
function refuseShallowBuild(): void {
  const shallow: string = execFileSync('git', ['rev-parse', '--is-shallow-repository'], { encoding: 'utf8' }).trim();
  if (process.env.CI && shallow === 'true') {
    throw new Error(`wiki: a shallow clone dates every page and ticket at the head commit (VitePress Wiki). ${SHALLOW_FIX}`);
  }
}

refuseShallowBuild();

export default defineConfig({
  title: 'coentrify',
  base: WIKI_BASE,
  description: 'Humans direct. Systems check. Agents work.',
  srcExclude: [
    ...EXCLUDED_FOLDERS.map((folder: string): string => `**/${folder}/**`),
    ...EXCLUDED_PAGES,
  ],
  rewrites: {
    'readme.md': 'index.md',
  },
  cleanUrls: true,
  metaChunk: true,
  lastUpdated: true,
  markdown: {
    anchor: { slugify: headingSlug },
    headers: { slugify: headingSlug },
  },
  themeConfig: {
    sidebar: buildSidebar(ROOT, [...EXCLUDED_FOLDERS, ...EXCLUDED_PAGES]),
    search: {
      provider: 'local',
    },
    socialLinks: [
      { icon: 'github', link: SOURCE_URL },
      { icon: 'npm', link: PACKAGE_URL },
    ],
  },
  vite: {
    plugins: [closedFolders(), sidebarRefresh(ROOT, [...EXCLUDED_FOLDERS, ...EXCLUDED_PAGES])],
    server: {
      port: WIKI_PORT,
      strictPort: true,
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  },
});
