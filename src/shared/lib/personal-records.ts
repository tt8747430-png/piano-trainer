import type { Locale, LocalText } from '@piano/ui/lib'
import { withFavourites } from './favourites'
import type { Identified } from './item-sources'

interface PersonalRecord extends Identified {
  readonly name: LocalText
}

interface Kept<Rec> {
  readonly records: readonly Rec[]
  readonly favourites: readonly string[]
}

interface RecordsPlace<Rec, Item> {
  readonly read: () => Kept<Rec>
  readonly write: (kept: Kept<Rec>) => void
  readonly keptName: (name: string) => string | null
  readonly itemOf: (record: Rec) => Item | null
  readonly madeFrom?: () => unknown
}

export function personalRecords<Rec extends PersonalRecord, Item>({
  read,
  write,
  keptName,
  itemOf,
  madeFrom = () => undefined,
}: RecordsPlace<Rec, Item>) {
  let held:
    | { readonly records: readonly Rec[]; readonly from: unknown; readonly items: readonly Item[] }
    | undefined
  const recordAt = (id: string) => read().records.find((each) => each.id === id)

  const replace = (record: Rec): boolean => {
    const { records, favourites } = read()
    if (!records.some((each) => each.id === record.id)) return false
    write({ records: records.map((each) => (each.id === record.id ? record : each)), favourites })
    return true
  }

  return {
    items: (): readonly Item[] => {
      const { records } = read()
      const from = madeFrom()
      if (held?.records !== records || held.from !== from)
        held = { records, from, items: records.flatMap((record) => itemOf(record) ?? []) }
      return held.items
    },
    recordAt,
    replace,
    add: (record: Rec) => {
      const { records, favourites } = read()
      write({ records: [...records, record], favourites })
    },
    rename: (id: string, name: string, locale: Locale): boolean => {
      const kept = keptName(name)
      const record = recordAt(id)
      return kept !== null && record !== undefined
        ? replace({ ...record, name: { ...record.name, [locale]: kept } })
        : false
    },
    remove: (id: string): (() => void) | null => {
      const { records, favourites } = read()
      const at = records.findIndex((each) => each.id === id)
      const record = records[at]
      if (!record) return null
      const favourite = favourites.includes(id)
      write({
        records: records.filter((each) => each.id !== id),
        favourites: withFavourites(favourites, [id], false),
      })
      return () => {
        const now = read()
        if (now.records.some((each) => each.id === id)) return
        write({
          records: now.records.toSpliced(Math.min(at, now.records.length), 0, record),
          favourites: withFavourites(now.favourites, [id], favourite),
        })
      }
    },
  }
}
