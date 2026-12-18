import type { ChordSheetsState } from './store'
import type { ChordSheetEntry, SavedChordSheet } from './types'

export const selectEntry =
  (id: string | undefined) =>
  (state: ChordSheetsState): ChordSheetEntry | undefined =>
    id === undefined ? state.scratch : state.sheets.find((sheet) => sheet.id === id)

export const selectSaved =
  (id: string | undefined) =>
  (state: ChordSheetsState): SavedChordSheet | undefined =>
    id === undefined ? undefined : state.sheets.find((sheet) => sheet.id === id)

export const selectScratchName = (state: ChordSheetsState): string | null => state.scratchName

export const selectRecent = (state: ChordSheetsState): ChordSheetsState['recent'] => state.recent

export const selectSheets = (state: ChordSheetsState): readonly SavedChordSheet[] => state.sheets
