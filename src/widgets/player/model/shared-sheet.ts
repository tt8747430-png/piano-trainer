import type { ChordSheet, SheetSection } from '@/shared/lib/arrangement'
import type { Key } from '@/shared/lib/music'

const MOST = 256
const sections = new Map<string, SheetSection>()
const keys = new Map<string, Key>()

function kept<T>(cache: Map<string, T>, value: T): T {
  const id = JSON.stringify(value)
  const there = cache.get(id)
  if (there) return there
  if (cache.size >= MOST) cache.clear()
  cache.set(id, value)
  return value
}

export function shareSections(sheet: ChordSheet): ChordSheet {
  return {
    ...sheet,
    key: kept(keys, sheet.key),
    sections: sheet.sections.map((section) => kept(sections, section)),
  }
}
