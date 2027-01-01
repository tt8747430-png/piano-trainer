import { useState } from 'react'
import { sheetToText, type ChordSheet } from '@piano/music/arrangement'
import type { ChordTrackInHand } from './use-chord-track'

const sectionTexts = (sheet: ChordSheet): string[] =>
  sheet.sections.map((section) => sheetToText({ ...sheet, sections: [section] }))

export function sectionNow(was: ChordSheet, now: ChordSheet, index: number): number | null {
  const before = sectionTexts(was)
  const after = sectionTexts(now)
  const most = Math.min(before.length, after.length)
  let first = 0
  while (first < most && before[first] === after[first]) first += 1
  let last = 0
  while (last < most - first && before.at(-1 - last) === after.at(-1 - last)) last += 1
  if (index < first) return index
  if (index >= before.length - last) return index + after.length - before.length
  const alike = after.indexOf(before[index] ?? '')
  if (alike >= 0) return alike
  return before.length === after.length ? index : null
}

export type HeldSheet = Pick<ChordTrackInHand, 'sheet' | 'history'>

export const isAnotherSheet = (was: HeldSheet, now: HeldSheet): boolean =>
  was.history !== now.history && sheetToText(was.sheet) !== sheetToText(now.sheet)

export function useSectionMoves(
  { sheet, history }: HeldSheet,
  follow: (place: (section: number) => number | null) => void,
) {
  const [seen, setSeen] = useState({ sheet, history })
  if (seen.sheet === sheet && seen.history === history) return
  setSeen({ sheet, history })
  const another = isAnotherSheet(seen, { sheet, history })
  follow((section) => (another ? null : sectionNow(seen.sheet, sheet, section)))
}
