import { keptContent } from '@/shared/api/content'
import { numeralsLine, numeralsParam, parseNumerals, type Numeral } from '@/shared/lib/music'
import { PROGRESSION_LIBRARY, type ProgressionId } from '../content/library'
import {
  PROGRESSION_STYLES,
  readsAsProgression,
  type LibraryProgression,
  type ProgressionStyle,
} from './types'

export const progressionMode = (progression: LibraryProgression, minor: boolean): boolean =>
  progression.major === undefined ? true : progression.minor === undefined ? false : minor

const lineIn = (progression: LibraryProgression, minor: boolean): string =>
  (progressionMode(progression, minor) ? progression.minor : progression.major) ?? ''

export const libraryNumerals = (progression: LibraryProgression, minor: boolean): Numeral[] =>
  parseNumerals(lineIn(progression, minor)) ?? []

export const libraryParam = (progression: LibraryProgression, minor: boolean): string =>
  numeralsParam(libraryNumerals(progression, minor))

export const libraryLine = (progression: LibraryProgression, minor: boolean): string =>
  numeralsLine(libraryNumerals(progression, minor))

const modeLine = (param: string, minor: boolean) => `${minor ? 'minor' : 'major'} ${param}`

let built: { revision: number; all: readonly LibraryProgression[] } = { revision: -1, all: [] }

export function libraryProgressions(): readonly LibraryProgression[] {
  const kept = keptContent()
  if (kept.revision === built.revision) return built.all
  const own = new Set(PROGRESSION_LIBRARY.map((each) => each.id))
  const all = [
    ...PROGRESSION_LIBRARY.map((each) => {
      const body = kept.body('progression', each.id)
      return readsAsProgression(each.id, body) ? body : each
    }),
    ...kept.ids('progression').flatMap((id) => {
      const body = kept.body('progression', id)
      return !own.has(id) && readsAsProgression(id, body) ? [body] : []
    }),
  ]
  built = { revision: kept.revision, all }
  return all
}

const indexes = new WeakMap<
  readonly LibraryProgression[],
  { byLine: ReadonlyMap<string, LibraryProgression>; byId: ReadonlyMap<string, LibraryProgression> }
>()

function indexed() {
  const all = libraryProgressions()
  const known = indexes.get(all)
  if (known) return known
  const made = {
    byLine: new Map(
      all.flatMap((each) =>
        [false, true]
          .filter((minor) => progressionMode(each, minor) === minor)
          .map((minor) => [modeLine(libraryParam(each, minor), minor), each] as const),
      ),
    ),
    byId: new Map(all.map((each) => [each.id, each] as const)),
  }
  indexes.set(all, made)
  return made
}

export const libraryProgression = (param: string, minor: boolean): LibraryProgression | undefined =>
  indexed().byLine.get(modeLine(param, minor))

export const shipsWithApp = (id: string): boolean =>
  PROGRESSION_LIBRARY.some((each) => each.id === id)

export const progressionById = (id: string): LibraryProgression | undefined =>
  indexed().byId.get(id)

export const libraryByStyle = (): readonly {
  readonly style: ProgressionStyle
  readonly progressions: readonly LibraryProgression[]
}[] =>
  PROGRESSION_STYLES.map((style) => ({
    style,
    progressions: libraryProgressions().filter((each) => each.style === style),
  }))

const COMMON: readonly ProgressionId[] = ['complete-cadence', 'doo-wop', 'jazz-cadence', 'axis']

export const commonProgressions = (): readonly LibraryProgression[] =>
  COMMON.flatMap((id) => progressionById(id) ?? [])
