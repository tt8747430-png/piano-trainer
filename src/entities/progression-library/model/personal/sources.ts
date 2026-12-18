import type { PracticeLibraryStore } from '@/entities/practice-library/@x/progression-library'
import { parseNumerals } from '@/shared/lib/music'
import type { ProgressionEditing, ProgressionMaking, ProgressionSource } from '../progressions'
import type { Progression } from '../types'
import { keptName, keptText, personalProgressionId, type PersonalProgression } from './ids'

export const PERSONAL_STYLE = 'personal'

export const progressionOf = ({
  id,
  name,
  line,
  minor,
  mode,
}: PersonalProgression): Progression => ({
  id,
  style: PERSONAL_STYLE,
  name,
  ...(mode ? { mode } : {}),
  ...(minor ? { minor: line } : { major: line }),
})

const readsAsLine = (line: string): boolean => (parseNumerals(line)?.length ?? 0) > 0

export function personalProgressionSource(store: PracticeLibraryStore): ProgressionSource {
  let held:
    { progressions: readonly PersonalProgression[]; items: readonly Progression[] } | undefined
  const items = (): readonly Progression[] => {
    const { progressions } = store.getState()
    if (held?.progressions === progressions) return held.items
    held = { progressions, items: progressions.map(progressionOf) }
    return held.items
  }
  const recordAt = (id: string) => store.getState().progressions.find((each) => each.id === id)
  const write = (record: PersonalProgression): boolean => {
    const { progressions } = store.getState()
    if (!progressions.some((each) => each.id === record.id)) return false
    store.setState({
      progressions: progressions.map((each) => (each.id === record.id ? record : each)),
    })
    return true
  }
  const editing: ProgressionEditing = {
    rename: (id, name, locale) => {
      const kept = keptName(name)
      const record = recordAt(id)
      return kept && record ? write({ ...record, name: { ...record.name, [locale]: kept } }) : false
    },
    save: (id, { name, line, minor, mode }) => {
      const kept = keptText(name)
      const record = recordAt(id)
      if (!kept || !record || !readsAsLine(line)) return false
      return write({
        id: record.id,
        name: kept,
        line,
        minor,
        ...(mode ? { mode } : {}),
      })
    },
    remove: (id) => {
      const { progressions, favourites } = store.getState()
      const at = progressions.findIndex((each) => each.id === id)
      const record = progressions[at]
      if (!record) return null
      const favourite = favourites.progressions.includes(id)
      store.setState((state) => ({
        progressions: state.progressions.filter((each) => each.id !== id),
        favourites: {
          ...state.favourites,
          progressions: state.favourites.progressions.filter((each) => each !== id),
        },
      }))
      return () =>
        store.setState((state) =>
          state.progressions.some((each) => each.id === id)
            ? state
            : {
                progressions: state.progressions.toSpliced(
                  Math.min(at, state.progressions.length),
                  0,
                  record,
                ),
                favourites: favourite
                  ? {
                      ...state.favourites,
                      progressions: [...state.favourites.progressions, id],
                    }
                  : state.favourites,
              },
        )
    },
  }
  const making: ProgressionMaking = {
    create: ({ name, line, minor, mode }) => {
      const kept = keptName(name)
      if (!kept || !readsAsLine(line)) return null
      const { progressions, nextProgression } = store.getState()
      const id = personalProgressionId(nextProgression)
      store.setState({
        progressions: [
          ...progressions,
          { id, name: { en: kept, ru: kept }, line, minor, ...(mode ? { mode } : {}) },
        ],
        nextProgression: nextProgression + 1,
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
