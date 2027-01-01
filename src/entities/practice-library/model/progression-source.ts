import { bothLanguages } from '@/shared/i18n'
import { freshNumber, keptText, personalRecords } from '@/shared/lib'
import { readsAsNumerals } from '@piano/music'
import {
  keptName,
  personalProgressionId,
  type PersonalProgression,
  type Progression,
  type ProgressionEditing,
  type ProgressionMaking,
  type ProgressionSource,
} from '@/entities/progression-library/@x/practice-library'
import type { PracticeLibraryStore } from './store'

const PERSONAL_STYLE = 'personal'

const progressionOf = ({ id, name, line, minor, mode }: PersonalProgression): Progression => ({
  id,
  style: PERSONAL_STYLE,
  name,
  ...(mode ? { mode } : {}),
  ...(minor ? { minor: line } : { major: line }),
})

export function personalProgressionSource(store: PracticeLibraryStore): ProgressionSource {
  const records = personalRecords<PersonalProgression, Progression>({
    read: () => {
      const { progressions, favourites } = store.getState()
      return { records: progressions, favourites: favourites.progressions }
    },
    write: ({ records, favourites }) =>
      store.setState((state) => ({
        progressions: records,
        favourites: { ...state.favourites, progressions: favourites },
      })),
    keptName,
    itemOf: progressionOf,
  })
  const editing: ProgressionEditing = {
    rename: records.rename,
    remove: records.remove,
    save: (id, { name, line, minor, mode }) => {
      const kept = keptText(name, keptName)
      const record = records.recordAt(id)
      if (!kept || !record || !readsAsNumerals(line)) return false
      return records.replace({
        id: record.id,
        name: kept,
        line,
        minor,
        ...(mode ? { mode } : {}),
      })
    },
  }
  const making: ProgressionMaking = {
    create: ({ name, line, minor, mode }) => {
      const kept = keptName(name)
      if (!kept || !readsAsNumerals(line)) return null
      const id = personalProgressionId(freshNumber())
      records.add({ id, name: bothLanguages(kept), line, minor, ...(mode ? { mode } : {}) })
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
