import { bundledContent, contentOfKind, perContentRevision } from '@/shared/api/content'
import { groupName, groupsOf } from '@/entities/group/@x/progression-library'
import type { LocalText } from '@/shared/i18n/local-text'
import { inContentOrder } from '@/shared/lib'
import { numeralsLine, numeralsParam, parseNumerals, type Numeral } from '@/shared/lib/music'
import { parseProgression, type LibraryProgression, type ProgressionStyle } from './types'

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

export const libraryProgressions = perContentRevision((): readonly LibraryProgression[] =>
  inContentOrder(contentOfKind('progression', parseProgression)),
)

export const blankProgression = (id: string, name: string): LibraryProgression => ({
  id,
  order: Math.max(0, ...libraryProgressions().map((each) => each.order)) + 1,
  style: 'pop',
  major: 'I IV V I',
  name: { en: name, ru: '' },
  character: { en: '', ru: '' },
})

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
  bundledContent().version('progression', id) !== undefined

export const progressionById = (id: string): LibraryProgression | undefined =>
  indexed().byId.get(id)

export const libraryByStyle = (): readonly {
  readonly style: ProgressionStyle
  readonly name: LocalText
  readonly progressions: readonly LibraryProgression[]
}[] =>
  groupsOf('progression-style').map(({ key: style, name }) => ({
    style,
    name,
    progressions: libraryProgressions().filter((each) => each.style === style),
  }))

export const progressionStyles = () => groupsOf('progression-style')

export const progressionStyleName = (style: ProgressionStyle, locale: keyof LocalText): string =>
  groupName('progression-style', style)?.[locale] ?? style
