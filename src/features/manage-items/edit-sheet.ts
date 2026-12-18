import type { ChordSheetEntry, ChordSheetsStore } from '@/entities/chord-sheet'

export function editSheet(
  store: ChordSheetsStore,
  id: string | undefined,
  change: Partial<ChordSheetEntry>,
): void {
  if (id === undefined) {
    store.setState((state) => ({ scratch: { ...state.scratch, ...change } }))
    return
  }
  store.setState((state) => ({
    sheets: state.sheets.map((sheet) => (sheet.id === id ? { ...sheet, ...change } : sheet)),
  }))
}

export interface HeldSheet {
  readonly entry: ChordSheetEntry
  readonly name: string | null
}

export function holdSheet(store: ChordSheetsStore, held: HeldSheet): HeldSheet {
  const { scratch, scratchName } = store.getState()
  store.setState({ scratch: held.entry, scratchName: held.name })
  return { entry: scratch, name: scratchName }
}
