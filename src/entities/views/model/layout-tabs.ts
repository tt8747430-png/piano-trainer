import { isRecord } from '@/shared/lib'

export type LayoutTabs = Readonly<Record<string, readonly string[]>>

const MOST_SONGS = 200

const latestSongs = (entries: readonly (readonly [string, readonly string[]])[]): LayoutTabs =>
  Object.fromEntries(entries.slice(-MOST_SONGS))

export const layoutTabsOf = (saved: unknown): LayoutTabs =>
  latestSongs(
    Object.entries(isRecord(saved) ? saved : {}).flatMap(([song, open]) =>
      Array.isArray(open)
        ? [[song, open.filter((ref): ref is string => typeof ref === 'string')] as const]
        : [],
    ),
  )

export const withLayoutTabs = (
  tabs: LayoutTabs,
  song: string,
  open: readonly string[],
): LayoutTabs =>
  latestSongs([...Object.entries(tabs).filter(([other]) => other !== song), [song, open]])
