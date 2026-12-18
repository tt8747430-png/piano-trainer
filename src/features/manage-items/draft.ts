import type { ChordSheetsStore } from '@/entities/chord-sheet'

const withDraft = (
  store: ChordSheetsStore,
  id: string,
  change: (draft: string | null, text: string) => { text?: string; draft: string | null },
) =>
  store.setState((state) => ({
    sheets: state.sheets.map((sheet) =>
      sheet.id === id ? { ...sheet, ...change(sheet.draft, sheet.text) } : sheet,
    ),
  }))

export function saveDraft(store: ChordSheetsStore, id: string): void {
  withDraft(store, id, (draft, text) => ({ text: draft ?? text, draft: null }))
}

export function discardDraft(store: ChordSheetsStore, id: string): string | null {
  const kept = store.getState().sheets.find((sheet) => sheet.id === id)?.draft ?? null
  withDraft(store, id, () => ({ draft: null }))
  return kept
}

export function restoreDraft(store: ChordSheetsStore, id: string, draft: string): void {
  withDraft(store, id, () => ({ draft }))
}
