import { bothLanguages, inLocale } from '@/shared/i18n'
import type { LocalText } from '@piano/ui/lib'
import { withFavourites, freshNumber, keptText } from '@/shared/lib'
import type { BookPattern } from '../book'
import { figureBook, isLeftFigureId, isRightFigureId, type FigureBook } from '../figure-book'
import { figurePattern } from '../figure-pattern'
import type { PatternEditing, PatternMaking, PatternSource } from '../patterns'
import type { LeftFigureId, RightFigureId } from '../types'
import { keptName, personalPatternId } from './ids'
import type { PersonalPattern, PersonalPatternsStore } from './store'

export const PERSONAL_GROUP = 'personal'

export function bookPatternOf(record: {
  readonly id: string
  readonly name: LocalText
  readonly rh: RightFigureId
  readonly lh: LeftFigureId
}): BookPattern {
  const figures = figureBook()
  const right = figures.rh.get(record.rh).name
  const left = figures.lh.get(record.lh).name
  return {
    id: record.id,
    group: PERSONAL_GROUP,
    name: record.name,
    idea: { en: `${right.en} · ${left.en}`, ru: `${right.ru} · ${left.ru}` },
    rh: record.rh,
    lh: record.lh,
    pattern: figurePattern(record.id, record.rh, record.lh),
  }
}

export function personalPatternSource(store: PersonalPatternsStore): PatternSource {
  let held:
    | {
        patterns: readonly PersonalPattern[]
        figures: FigureBook
        items: readonly BookPattern[]
      }
    | undefined
  const items = (): readonly BookPattern[] => {
    const { patterns } = store.getState()
    const figures = figureBook()
    if (held?.patterns === patterns && held.figures === figures) return held.items
    held = { patterns, figures, items: patterns.map(bookPatternOf) }
    return held.items
  }
  const recordAt = (id: string) => store.getState().patterns.find((each) => each.id === id)
  const write = (record: PersonalPattern): boolean => {
    const { patterns } = store.getState()
    if (!patterns.some((each) => each.id === record.id)) return false
    store.setState({
      patterns: patterns.map((each) => (each.id === record.id ? record : each)),
    })
    return true
  }
  const editing: PatternEditing = {
    rename: (id, name, locale) => {
      const kept = keptName(name)
      const record = recordAt(id)
      return kept && record
        ? write({ ...record, name: inLocale(record.name, locale, kept) })
        : false
    },
    save: (id, { name, rh, lh }) => {
      const kept = keptText(name, keptName)
      const record = recordAt(id)
      return kept && record && isRightFigureId(rh) && isLeftFigureId(lh)
        ? write({ ...record, name: kept, rh, lh })
        : false
    },
    remove: (id) => {
      const { patterns, favourites } = store.getState()
      const at = patterns.findIndex((each) => each.id === id)
      const record = patterns[at]
      if (!record) return null
      const favourite = favourites.includes(id)
      store.setState((state) => ({
        patterns: state.patterns.filter((each) => each.id !== id),
        favourites: withFavourites(state.favourites, [id], false),
      }))
      return () =>
        store.setState((state) =>
          state.patterns.some((each) => each.id === id)
            ? state
            : {
                patterns: state.patterns.toSpliced(Math.min(at, state.patterns.length), 0, record),
                favourites: withFavourites(state.favourites, [id], favourite),
              },
        )
    },
  }
  const making: PatternMaking = {
    create: ({ name, rh, lh }) => {
      const kept = keptName(name)
      if (!kept || !isRightFigureId(rh) || !isLeftFigureId(lh)) return null
      const { patterns } = store.getState()
      const id = personalPatternId(freshNumber())
      store.setState({
        patterns: [...patterns, { id, name: bothLanguages(kept), rh, lh }],
      })
      return id
    },
  }
  return {
    items,
    subscribe: (listener) => store.subscribe(listener),
    editing,
    making,
  }
}
