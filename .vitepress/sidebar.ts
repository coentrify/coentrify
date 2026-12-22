import { readdirSync, readFileSync } from 'node:fs';
import type { Dirent } from 'node:fs';
import { join } from 'node:path';
import type { DefaultTheme } from 'vitepress';

const MARKDOWN_EXTENSION: string = '.md';
const HOME_PAGE: string = 'readme.md';
const ROOT_PAGE_ORDER: readonly string[] = [
  HOME_PAGE,
  'philosophy.md',
  'standards.md',
  'how-it-works.md',
  'directing.md',
  'onboarding.md',
  'recommendations.md',
  'coentrify-json.md',
  'commands.md',
  'origin.md',
];
const FOLDER_OVERVIEW: string = 'overview.md';
const FOLDER_OVERVIEW_TEXT: string = 'Overview';
const FOLDER_PAGE_ORDER: readonly string[] = [FOLDER_OVERVIEW];
const CHANGELOG_FOLDER: string = 'changelog';
const NEWEST_FIRST_FOLDERS: readonly string[] = [CHANGELOG_FOLDER, join(CHANGELOG_FOLDER, 'migrations')];
const VERSION_TITLE: RegExp = /^(\d+\.\d+)\.\d+$/;
const SERIES_TITLE: RegExp = /^\d+\.\d+$/;
const TITLE_PATTERN: RegExp = /^# (.+)$/m;
const FOLDER_TITLES: Readonly<Record<string, string>> = {
  ai: 'AI',
  e2e: 'E2E',
  ui: 'UI',
  typescript: 'TypeScript',
};

type RankedPage = { rank: number; text: string; link: string; docFooterText?: string };

function pageTitle(filePath: string, fallback: string): string {
  const match: RegExpMatchArray | null = readFileSync(filePath, 'utf8').match(TITLE_PATTERN);
  return match ? match[1].trim() : fallback;
}

function folderTitle(name: string): string {
  if (FOLDER_TITLES[name]) {
    return FOLDER_TITLES[name];
  }
  return name
    .split('-')
    .map((word: string): string => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function pageRank(name: string, order: readonly string[]): number {
  const rank: number = order.indexOf(name);
  return rank === -1 ? order.length : rank;
}

function pageLink(relativePath: string): string {
  if (relativePath === HOME_PAGE) {
    return '/';
  }
  return `/${relativePath.slice(0, -MARKDOWN_EXTENSION.length)}`;
}

// The changelog's pages with each earlier series' versions folded under the page of their series.
function underSeries(pages: readonly DefaultTheme.SidebarItem[]): DefaultTheme.SidebarItem[] {
  const series: Set<string> = new Set(
    pages.map((page: DefaultTheme.SidebarItem): string => page.text ?? '').filter((text: string): boolean => SERIES_TITLE.test(text)),
  );
  const seriesOf = (page: DefaultTheme.SidebarItem): string | undefined => (page.text ?? '').match(VERSION_TITLE)?.[1];
  return pages
    .filter((page: DefaultTheme.SidebarItem): boolean => !series.has(seriesOf(page) ?? ''))
    .map((page: DefaultTheme.SidebarItem): DefaultTheme.SidebarItem =>
      series.has(page.text ?? '')
        ? { ...page, collapsed: true, items: pages.filter((version: DefaultTheme.SidebarItem): boolean => seriesOf(version) === page.text) }
        : page,
    );
}

function folderItems(
  root: string,
  relativeFolder: string,
  excluded: readonly string[],
): DefaultTheme.SidebarItem[] {
  const entries: Dirent[] = readdirSync(join(root, relativeFolder), { withFileTypes: true }).filter(
    (entry: Dirent): boolean => !entry.name.startsWith('.') && !excluded.includes(entry.name),
  );

  const order: readonly string[] = relativeFolder === '' ? ROOT_PAGE_ORDER : FOLDER_PAGE_ORDER;
  const newestFirst: boolean = NEWEST_FIRST_FOLDERS.includes(relativeFolder);

  const pages: DefaultTheme.SidebarItem[] = entries
    .filter((entry: Dirent): boolean => entry.isFile() && entry.name.endsWith(MARKDOWN_EXTENSION))
    .map((entry: Dirent): RankedPage => {
      const relativePath: string = join(relativeFolder, entry.name);
      const title: string = pageTitle(join(root, relativePath), entry.name);
      const rank: number = pageRank(entry.name, order);
      const link: string = pageLink(relativePath);
      if (relativeFolder !== '' && entry.name === FOLDER_OVERVIEW) {
        return { rank, text: FOLDER_OVERVIEW_TEXT, link, docFooterText: title };
      }
      return { rank, text: title, link };
    })
    .sort(
      (a: RankedPage, b: RankedPage): number =>
        a.rank - b.rank ||
        (newestFirst
          ? b.text.localeCompare(a.text, undefined, { numeric: true })
          : a.text.localeCompare(b.text)),
    )
    .map(({ text, link, docFooterText }: RankedPage): DefaultTheme.SidebarItem =>
      docFooterText ? { text, link, docFooterText } : { text, link },
    );

  const groups: DefaultTheme.SidebarItem[] = entries
    .filter((entry: Dirent): boolean => entry.isDirectory())
    .sort((a: Dirent, b: Dirent): number => a.name.localeCompare(b.name))
    .map(
      (entry: Dirent): DefaultTheme.SidebarItem => ({
        text: folderTitle(entry.name),
        collapsed: true,
        items: folderItems(root, join(relativeFolder, entry.name), excluded),
      }),
    )
    .filter((group: DefaultTheme.SidebarItem): boolean => (group.items?.length ?? 0) > 0);

  return [...(relativeFolder === CHANGELOG_FOLDER ? underSeries(pages) : pages), ...groups];
}

export function buildSidebar(root: string, excluded: readonly string[]): DefaultTheme.SidebarItem[] {
  return folderItems(root, '', excluded);
}
