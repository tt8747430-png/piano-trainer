import type { ChordSheet } from './chord-sheet'
import { textToSheet } from './chord-sheet-text'

export function sheetNamed(text: string): ChordSheet {
  const sheet = textToSheet(text)
  if (!sheet) throw new Error(`not a chord sheet: ${text}`)
  return sheet
}
