import { bothLanguages } from '@/shared/i18n'
import type { LocalText } from '@piano/ui/lib'
import { freshNumber, keptText, personalRecords } from '@/shared/lib'
import type { BookPattern } from '../book'
import { figureBook, isLeftFigureId, isRightFigureId } from '../figure-book'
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
  const records = personalRecords<PersonalPattern, BookPattern>({
    read: () => {
      const { patterns, favourites } = store.getState()
      return { records: patterns, favourites }
    },
    write: ({ records, favourites }) => store.setState({ patterns: records, favourites }),
    keptName,
    itemOf: ({ id, name, rh, lh }) =>
      isRightFigureId(rh) && isLeftFigureId(lh) ? bookPatternOf({ id, name, rh, lh }) : null,
    madeFrom: figureBook,
  })
  const editing: PatternEditing = {
    rename: records.rename,
    remove: records.remove,
    save: (id, { name, rh, lh }) => {
      const kept = keptText(name, keptName)
      const record = records.recordAt(id)
      return kept && record && isRightFigureId(rh) && isLeftFigureId(lh)
        ? records.replace({ ...record, name: kept, rh, lh })
        : false
    },
  }
  const making: PatternMaking = {
    create: ({ name, rh, lh }) => {
      const kept = keptName(name)
      if (!kept || !isRightFigureId(rh) || !isLeftFigureId(lh)) return null
      const id = personalPatternId(freshNumber())
      records.add({ id, name: bothLanguages(kept), rh, lh })
      return id
    },
  }
  return {
    items: records.items,
    subscribe: (listener) => store.subscribe(listener),
    editing,
    making,
  }
}
