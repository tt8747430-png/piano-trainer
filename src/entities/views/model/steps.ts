import { isRecord } from '@/shared/lib'
import { renameParam, renamePath } from './renamed-refs'

const MOVED_PAGES: readonly (readonly [string, string])[] = [
  ['/practice/trainers/', '/practice/quiz/'],
  ['/practice/studies/', '/practice/accompaniment/studies/'],
  ['/practice/patterns/', '/practice/accompaniment/patterns/'],
]

const MOVED_TOOLS: Readonly<Record<string, string>> = {
  '/practice/chords/find': '/practice/chord-finder',
  '/practice/progressions/reharmonise': '/practice/reharmonise',
  '/practice/progressions/passing': '/practice/passing-chords',
}

function movedPath(path: string): string {
  const tool = MOVED_TOOLS[path]
  if (tool !== undefined) return tool
  const page = MOVED_PAGES.find(([from]) => path.startsWith(from))
  return page ? `${page[1]}${path.slice(page[0].length)}` : path
}

export const practicePathsMoved = (saved: unknown): unknown =>
  isRecord(saved) && isRecord(saved.views)
    ? {
        ...saved,
        views: Object.fromEntries(
          Object.entries(saved.views).map(([path, view]) => [movedPath(path), view]),
        ),
      }
    : saved

const renamedView = (path: string, view: unknown): unknown =>
  isRecord(view)
    ? Object.fromEntries(
        Object.entries(view).map(([param, value]) => [
          param,
          typeof value === 'string' ? renameParam(path, param, value) : value,
        ]),
      )
    : view

export const personalIdsPerKind = (saved: unknown): unknown =>
  isRecord(saved) && isRecord(saved.views)
    ? {
        ...saved,
        views: Object.fromEntries(
          Object.entries(saved.views).map(([path, view]) => [
            renamePath(path),
            renamedView(path, view),
          ]),
        ),
      }
    : saved

const PLAYLIST_PATHS: readonly (readonly [string, string])[] = [
  ['/songs/folders/', '/songs/playlists/'],
  ['/songs/shared-folders/', '/songs/shared-playlists/'],
]

export function playlistPathMoved(path: string): string {
  const moved = PLAYLIST_PATHS.find(([from]) => path.startsWith(from))
  return moved ? `${moved[1]}${path.slice(moved[0].length)}` : path
}

export const playlistPathsMoved = (saved: unknown): unknown =>
  isRecord(saved) && isRecord(saved.views)
    ? {
        ...saved,
        views: Object.fromEntries(
          Object.entries(saved.views).map(([path, view]) => [playlistPathMoved(path), view]),
        ),
      }
    : saved

export const panelSizesKept = (saved: unknown): unknown =>
  isRecord(saved) ? { ...saved, panelSizes: {} } : saved

export const panelsHiddenKept = (saved: unknown): unknown =>
  isRecord(saved)
    ? { ...saved, hiddenPanels: [], panelWindow: null, propertiesPlace: 'bottom' }
    : saved

export const layoutTabsKept = (saved: unknown): unknown =>
  isRecord(saved) ? { ...saved, layoutTabs: {} } : saved

export const panelWindowsKept = (saved: unknown): unknown => {
  if (!isRecord(saved)) return saved
  const { panelWindow, ...rest } = saved
  return { ...rest, panelWindows: panelWindow ? { rail: panelWindow } : {} }
}

export const VIEWS_STEPS = {
  1: practicePathsMoved,
  2: personalIdsPerKind,
  3: playlistPathsMoved,
  4: panelSizesKept,
  5: panelsHiddenKept,
  6: layoutTabsKept,
  7: panelWindowsKept,
} as const
