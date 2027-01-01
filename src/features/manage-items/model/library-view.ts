import { type ItemPictureOf } from '@piano/ui/music'
import type { ReactElement, ReactNode } from 'react'
import type { PatternFeel, PatternTexture } from '@/entities/pattern'
import { stageRank, type Stage } from '@/entities/step'
import { queryMatcher } from '@piano/ui/lib'
import type { RowAction } from '@piano/ui'

export const PRACTICE_SORTS = ['group', 'name', 'level'] as const
type PracticeSort = (typeof PRACTICE_SORTS)[number]

export const ALL = 'all'
export const FAVOURITES = 'favourites'
export const RECENT = 'recent'
const RECENT_LEADING = 3
export const PERSONAL = 'personal'
export const HIDDEN = 'hidden'

export interface PracticeLibraryView {
  readonly q: string
  readonly sort: PracticeSort
  readonly place: string
  readonly stage: Stage | 'any'
  readonly mode: KeyMode | 'any'
  readonly texture: PatternTexture | 'any'
  readonly feel: PatternFeel | 'any'
}

export const LIBRARY_FILTERS_OFF = {
  stage: 'any',
  mode: 'any',
  texture: 'any',
  feel: 'any',
} as const satisfies Partial<PracticeLibraryView>

export const isLibraryFiltered = ({ stage, mode, texture, feel }: PracticeLibraryView): boolean =>
  [stage, mode, texture, feel].some((each) => each !== 'any')

export const KEY_MODES = ['major', 'minor'] as const
export type KeyMode = (typeof KEY_MODES)[number]

export interface LibraryGroup {
  readonly id: string
  readonly name: string
  readonly keptEmpty?: boolean
}

interface LibrarySection {
  readonly id: string
  readonly name: string
}

export interface LibraryItem {
  readonly id: string
  readonly name: string
  readonly detail: string
  readonly group: string
  readonly section?: LibrarySection
  readonly stage?: Stage
  readonly modes?: readonly KeyMode[]
  readonly texture?: PatternTexture
  readonly feel?: PatternFeel
  readonly extra?: string
  readonly third?: string
  readonly words?: readonly string[]
  readonly picture: ItemPictureOf
  readonly link: ReactElement
  readonly favourite: boolean
  readonly actions: readonly RowAction[]
  readonly trailing?: ReactNode
  readonly sample?: { readonly playing: boolean; toggle(): void }
  readonly hiddenPlace?: LibraryGroup | null
  readonly hide?: { readonly hidden: boolean; toggle(): void }
  readonly remove?: () => (() => void) | null
}

export interface ShownSection extends LibrarySection {
  readonly items: readonly LibraryItem[]
}

export interface LibraryShown {
  readonly place: string
  readonly items: readonly LibraryItem[]
  readonly sections: readonly ShownSection[]
  readonly counts: Readonly<Record<string, number>>
  readonly filtering: boolean
  readonly scope: number
  readonly stages: readonly Stage[]
  readonly stageCounts: Readonly<Partial<Record<Stage, number>>>
  readonly modeCounts: Readonly<Record<KeyMode, number>>
  readonly textureCounts: Readonly<Record<PatternTexture, number>>
  readonly feelCounts: Readonly<Record<PatternFeel, number>>
}

const placesOf = (groups: readonly LibraryGroup[], personal: boolean): string[] => [
  ...groups.map((group) => group.id),
  ...(personal ? [PERSONAL] : []),
  HIDDEN,
]

export const placeChoices = (
  { counts, place }: Pick<LibraryShown, 'counts' | 'place'>,
  personal: boolean,
): readonly string[] => [
  ALL,
  FAVOURITES,
  ...((counts[RECENT] ?? 0) > 0 ? [RECENT] : []),
  ...(personal ? [PERSONAL] : []),
  ...((counts[HIDDEN] ?? 0) > 0 || place === HIDDEN ? [HIDDEN] : []),
]

export function libraryShown(
  items: readonly LibraryItem[],
  view: PracticeLibraryView,
  {
    groups,
    personal,
    compare,
    names,
    recent = [],
  }: {
    groups: readonly LibraryGroup[]
    personal: boolean
    compare: (a: string, b: string) => number
    names: Readonly<
      Record<typeof RECENT | typeof FAVOURITES | typeof PERSONAL | typeof HIDDEN, string>
    >
    recent?: readonly string[]
  },
): LibraryShown {
  const places = placesOf(groups, personal)
  const place =
    view.place === FAVOURITES || view.place === RECENT || places.includes(view.place)
      ? view.place
      : ALL
  const used = (item: LibraryItem) => item.group !== HIDDEN && recent.includes(item.id)
  const inPlace = (item: LibraryItem) =>
    place === ALL
      ? item.group !== HIDDEN
      : place === FAVOURITES
        ? item.favourite
        : place === RECENT
          ? used(item)
          : item.group === place
  const scoped = items.filter(inPlace)
  const fits = {
    stage: (item: LibraryItem, stage = view.stage) => stage === 'any' || item.stage === stage,
    mode: (item: LibraryItem, mode = view.mode) =>
      mode === 'any' || (item.modes ?? []).includes(mode),
    texture: (item: LibraryItem, texture = view.texture) =>
      texture === 'any' || item.texture === texture,
    feel: (item: LibraryItem, feel = view.feel) => feel === 'any' || item.feel === feel,
  }
  const keptBesides = (filter: keyof typeof LIBRARY_FILTERS_OFF | null) =>
    scoped.filter(
      (item) =>
        (filter === 'stage' || fits.stage(item)) &&
        (filter === 'mode' || fits.mode(item)) &&
        (filter === 'texture' || fits.texture(item)) &&
        (filter === 'feel' || fits.feel(item)),
    )
  const order = new Map(places.map((id, at) => [id, at]))
  const groupAt = (item: LibraryItem) => order.get(item.group) ?? places.length
  const sorted = (list: readonly LibraryItem[]): LibraryItem[] => {
    if (view.sort === 'name') return list.toSorted((a, b) => compare(a.name, b.name))
    if (view.sort === 'level')
      return list.toSorted(
        (a, b) =>
          (a.stage ? stageRank(a.stage) : 5) - (b.stage ? stageRank(b.stage) : 5) ||
          compare(a.name, b.name),
      )
    return list.toSorted((a, b) => groupAt(a) - groupAt(b))
  }
  const byRecent = (list: readonly LibraryItem[]) =>
    list.toSorted((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id))
  const keepable = keptBesides(null)
  const kept = keepable.filter(
    queryMatcher(
      keepable,
      (item) => [item.name, item.detail, item.extra ?? '', ...(item.words ?? [])],
      view.q,
    ),
  )
  const shown = place === RECENT && view.sort === 'group' ? byRecent(kept) : sorted(kept)
  const filtering = view.q.trim() !== '' || isLibraryFiltered(view)
  const counts: Record<string, number> = {
    [ALL]: items.filter((item) => item.group !== HIDDEN).length,
    [FAVOURITES]: items.filter((item) => item.favourite).length,
    [RECENT]: items.filter(used).length,
  }
  for (const item of items) counts[item.group] = (counts[item.group] ?? 0) + 1
  const sectionOf = (item: LibraryItem): LibrarySection =>
    item.section ?? {
      id: item.group,
      name:
        item.group === PERSONAL || item.group === HIDDEN
          ? names[item.group]
          : (groups.find((group) => group.id === item.group)?.name ?? item.group),
    }
  const runs = new Map<string, { section: LibrarySection; at: number; items: LibraryItem[] }>()
  items.forEach((item, at) => {
    const section = sectionOf(item)
    if (!runs.has(section.id)) runs.set(section.id, { section, at, items: [] })
  })
  for (const item of shown) runs.get(sectionOf(item).id)?.items.push(item)
  const byBook = [...runs.values()]
    .filter((run) => run.items.length > 0)
    .toSorted((a, b) => a.at - b.at)
    .map(({ section, items: rows }) => ({ ...section, items: rows }))
  const empty: ShownSection[] =
    place === ALL && !filtering
      ? groups.flatMap(({ id, name, keptEmpty }) =>
          keptEmpty && !shown.some((item) => item.group === id) ? [{ id, name, items: [] }] : [],
        )
      : []
  const sectionAt = ({ id, items: [first] }: ShownSection) =>
    order.get(first?.group ?? id) ?? places.length
  const byPlace = [...byBook, ...empty].toSorted((a, b) => sectionAt(a) - sectionAt(b))
  const favourites = shown.filter((item) => item.favourite)
  const lately = byRecent(shown.filter(used)).slice(0, RECENT_LEADING)
  const leading: ShownSection[] =
    place === ALL && !filtering
      ? [
          ...(lately.length > 0 ? [{ id: RECENT, name: names[RECENT], items: lately }] : []),
          ...(favourites.length > 0
            ? [{ id: FAVOURITES, name: names[FAVOURITES], items: favourites }]
            : []),
        ]
      : []
  const sections: ShownSection[] =
    place === FAVOURITES || place === RECENT
      ? shown.length > 0
        ? [{ id: place, name: names[place], items: shown }]
        : []
      : [...leading, ...byPlace]
  const stages = [...new Set(scoped.flatMap((item) => (item.stage ? [item.stage] : [])))].toSorted(
    (a, b) => stageRank(a) - stageRank(b),
  )
  const counted = {
    stage: keptBesides('stage'),
    mode: keptBesides('mode'),
    texture: keptBesides('texture'),
    feel: keptBesides('feel'),
  }
  const withStage = (stage: Stage) => counted.stage.filter((item) => fits.stage(item, stage)).length
  const withMode = (mode: KeyMode) => counted.mode.filter((item) => fits.mode(item, mode)).length
  const withTexture = (texture: PatternTexture) =>
    counted.texture.filter((item) => fits.texture(item, texture)).length
  const withFeel = (feel: PatternFeel) =>
    counted.feel.filter((item) => fits.feel(item, feel)).length
  return {
    place,
    items: shown,
    sections,
    counts,
    filtering,
    scope: scoped.length,
    stages,
    stageCounts: Object.fromEntries(stages.map((stage) => [stage, withStage(stage)])),
    modeCounts: { major: withMode('major'), minor: withMode('minor') },
    textureCounts: {
      block: withTexture('block'),
      broken: withTexture('broken'),
      mixed: withTexture('mixed'),
    },
    feelCounts: {
      straight: withFeel('straight'),
      swing: withFeel('swing'),
      syncopated: withFeel('syncopated'),
    },
  }
}
