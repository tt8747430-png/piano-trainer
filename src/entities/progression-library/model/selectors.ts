import { bundledContent, contentOfKind, perContentRevision } from '@/shared/api/content'
import { groupName, groupsOf } from '@/entities/group/@x/progression-library'
import type { LocalText } from '@piano/ui/lib'
import { inContentOrder } from '@/shared/lib'
import { numeralsLine, numeralsParam, parseNumerals, type Numeral } from '@piano/music'
import {
  parseProgression,
  type CatalogProgression,
  type Progression,
  type ProgressionStyle,
} from './types'

export const progressionMode = (progression: Progression, minor: boolean): boolean =>
  progression.major === undefined ? true : progression.minor === undefined ? false : minor

export const hasBothModes = ({ major, minor }: Progression): boolean =>
  major !== undefined && minor !== undefined

const lineIn = (progression: Progression, minor: boolean): string =>
  (progressionMode(progression, minor) ? progression.minor : progression.major) ?? ''

export const progressionNumerals = (progression: Progression, minor: boolean): Numeral[] =>
  parseNumerals(lineIn(progression, minor)) ?? []

export const progressionParam = (progression: Progression, minor: boolean): string =>
  numeralsParam(progressionNumerals(progression, minor))

export const progressionLine = (progression: Progression, minor: boolean): string =>
  numeralsLine(progressionNumerals(progression, minor))

const modeLine = (param: string, minor: boolean) => `${minor ? 'minor' : 'major'} ${param}`

export const catalogProgressionItems = perContentRevision((): readonly CatalogProgression[] =>
  inContentOrder(contentOfKind('progression', parseProgression)),
)

export const blankProgression = (id: string, name: string): CatalogProgression => ({
  id,
  order: Math.max(0, ...catalogProgressionItems().map((each) => each.order)) + 1,
  style: 'pop',
  major: 'I IV V I',
  name: { en: name, ru: '' },
  character: { en: '', ru: '' },
})

const indexes = new WeakMap<
  readonly CatalogProgression[],
  {
    byLine: ReadonlyMap<string, CatalogProgression>
    byId: ReadonlyMap<string, CatalogProgression>
  }
>()

function indexed() {
  const all = catalogProgressionItems()
  const known = indexes.get(all)
  if (known) return known
  const made = {
    byLine: new Map(
      all.flatMap((each) =>
        [false, true]
          .filter((minor) => progressionMode(each, minor) === minor)
          .map((minor) => [modeLine(progressionParam(each, minor), minor), each] as const),
      ),
    ),
    byId: new Map(all.map((each) => [each.id, each] as const)),
  }
  indexes.set(all, made)
  return made
}

export const catalogProgressionOfLine = (
  param: string,
  minor: boolean,
): CatalogProgression | undefined => indexed().byLine.get(modeLine(param, minor))

export const shipsWithApp = (id: string): boolean =>
  bundledContent().version('progression', id) !== undefined

export const catalogProgression = (id: string): CatalogProgression | undefined =>
  indexed().byId.get(id)

export const progressionStyles = () => groupsOf('progression-style')

export const progressionsByStyle = (
  progressions: readonly Progression[],
): readonly {
  readonly style: ProgressionStyle
  readonly name: LocalText
  readonly progressions: readonly Progression[]
}[] =>
  progressionStyles().map(({ key: style, name }) => ({
    style,
    name,
    progressions: progressions.filter((each) => each.style === style),
  }))

export const progressionStyleName = (style: ProgressionStyle, locale: keyof LocalText): string =>
  groupName('progression-style', style)[locale]
