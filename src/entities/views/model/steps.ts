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

export const VIEWS_STEPS = {
  1: practicePathsMoved,
  2: personalIdsPerKind,
} as const
