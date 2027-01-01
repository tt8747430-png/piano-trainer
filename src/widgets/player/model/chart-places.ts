import { sectionChords, type ChordSheet } from '@piano/music/arrangement'
import type { BoxPlace } from './engine'

export function chordAt(sheet: ChordSheet, place: BoxPlace) {
  const section = sheet.sections[place.section]
  return section ? sectionChords(section)[place.index] : undefined
}

export function chordBefore(sheet: ChordSheet, place: BoxPlace | null) {
  const until = place && chordAt(sheet, place) ? place : null
  return sheet.sections
    .flatMap((section, at) =>
      sectionChords(section).filter(
        (_, index) => !until || at < until.section || (at === until.section && index < until.index),
      ),
    )
    .at(-1)?.chord
}

export function nextPlace(sheet: ChordSheet, place: BoxPlace, step: -1 | 1): BoxPlace | null {
  const count = (at: number) => {
    const section = sheet.sections[at]
    return section ? sectionChords(section).length : 0
  }
  const { section } = place
  const index = place.index + step
  if (index >= 0 && index < count(section)) return { section, index }
  if (step < 0) return section > 0 ? { section: section - 1, index: count(section - 1) } : null
  return section < sheet.sections.length - 1 ? { section: section + 1, index: 0 } : null
}
