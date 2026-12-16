import { isRecord } from '@/shared/lib'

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

export const VIEWS_STEPS = {
  1: practicePathsMoved,
} as const
