import {
  IN_HAND,
  MOST_RECENT_SHEETS,
  MOST_SHEETS,
  newEntry,
  sheetName,
  type ChordSheetEntry,
  type ChordSheetsStore,
} from '@/entities/chord-sheet'

export function saveScratchAs(
  store: ChordSheetsStore,
  name: string,
  entry: ChordSheetEntry,
): string | null {
  const kept = sheetName(name)
  const { sheets, nextId } = store.getState()
  if (!kept || sheets.length >= MOST_SHEETS) return null
  const id = `sheet-${nextId}`
  const { text, draft, style, tempo, settings } = entry
  store.setState({
    sheets: [
      { id, name: kept, text: draft ?? text, draft: null, style, tempo, settings, online: null },
      ...sheets,
    ],
    nextId: nextId + 1,
  })
  return id
}

export function renameSheet(store: ChordSheetsStore, id: string, name: string): boolean {
  const kept = sheetName(name)
  const { sheets } = store.getState()
  if (!kept || !sheets.some((sheet) => sheet.id === id)) return false
  store.setState({
    sheets: sheets.map((sheet) => (sheet.id === id ? { ...sheet, name: kept } : sheet)),
  })
  return true
}

export function duplicateSheet(store: ChordSheetsStore, id: string, name: string): string | null {
  const { sheets, nextId } = store.getState()
  const at = sheets.findIndex((sheet) => sheet.id === id)
  const original = sheets[at]
  const kept = sheetName(name)
  if (!original || !kept || sheets.length >= MOST_SHEETS) return null
  const copy = { ...original, id: `sheet-${nextId}`, name: kept, online: null }
  store.setState({
    sheets: [...sheets.slice(0, at + 1), copy, ...sheets.slice(at + 1)],
    nextId: nextId + 1,
  })
  return copy.id
}

export function deleteSheet(store: ChordSheetsStore, id: string): (() => void) | null {
  const { sheets } = store.getState()
  const at = sheets.findIndex((sheet) => sheet.id === id)
  const gone = sheets[at]
  if (!gone) return null
  store.setState({ sheets: sheets.filter((sheet) => sheet.id !== id) })
  return () => {
    const now = store.getState().sheets
    if (now.some((sheet) => sheet.id === id)) return
    store.setState({ sheets: [...now.slice(0, at), gone, ...now.slice(at)] })
  }
}

export function markOpened(store: ChordSheetsStore, id: string | undefined): void {
  const opened = id ?? IN_HAND
  const { recent } = store.getState()
  if (recent[0] === opened) return
  store.setState({
    recent: [opened, ...recent.filter((each) => each !== opened)].slice(0, MOST_RECENT_SHEETS),
  })
}

export function startNew(store: ChordSheetsStore): void {
  store.setState({ scratch: newEntry(), scratchName: null })
}
