import {
  IN_HAND,
  MOST_RECENT_SHEETS,
  MOST_SHEETS,
  NEW_ENTRY,
  sheetName,
  type ChordSheetEntry,
  type ChordSheetsStore,
} from '@/entities/chord-sheet'

export function saveAsMine(
  store: ChordSheetsStore,
  name: string,
  entry: ChordSheetEntry,
): string | null {
  const kept = sheetName(name)
  const { mine, nextId } = store.getState()
  if (!kept || mine.length >= MOST_SHEETS) return null
  const id = `sheet-${nextId}`
  const { text, draft, style, tempo, settings } = entry
  store.setState({
    mine: [
      { id, name: kept, text: draft ?? text, draft: null, style, tempo, settings, online: null },
      ...mine,
    ],
    nextId: nextId + 1,
  })
  return id
}

export function renameSheet(store: ChordSheetsStore, id: string, name: string): boolean {
  const kept = sheetName(name)
  const { mine } = store.getState()
  if (!kept || !mine.some((sheet) => sheet.id === id)) return false
  store.setState({
    mine: mine.map((sheet) => (sheet.id === id ? { ...sheet, name: kept } : sheet)),
  })
  return true
}

export function duplicateSheet(store: ChordSheetsStore, id: string, name: string): string | null {
  const { mine, nextId } = store.getState()
  const at = mine.findIndex((sheet) => sheet.id === id)
  const original = mine[at]
  const kept = sheetName(name)
  if (!original || !kept || mine.length >= MOST_SHEETS) return null
  const copy = { ...original, id: `sheet-${nextId}`, name: kept, online: null }
  store.setState({
    mine: [...mine.slice(0, at + 1), copy, ...mine.slice(at + 1)],
    nextId: nextId + 1,
  })
  return copy.id
}

export function deleteSheet(store: ChordSheetsStore, id: string): (() => void) | null {
  const { mine } = store.getState()
  const at = mine.findIndex((sheet) => sheet.id === id)
  const gone = mine[at]
  if (!gone) return null
  store.setState({ mine: mine.filter((sheet) => sheet.id !== id) })
  return () => {
    const now = store.getState().mine
    if (now.some((sheet) => sheet.id === id)) return
    store.setState({ mine: [...now.slice(0, at), gone, ...now.slice(at)] })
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
  store.setState({ scratch: NEW_ENTRY, scratchName: null })
}
