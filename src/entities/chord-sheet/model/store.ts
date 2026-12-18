import type { StoreApi } from 'zustand/vanilla'
import { defaultStyleId } from '@/entities/pattern/@x/chord-sheet'
import { createSavedStore, isRecord, savedObject, type SavingOptions } from '@/shared/lib'
import { emptySheet, sheetToText, textToSheet } from '@/shared/lib/arrangement'
import {
  BAND_PARTS,
  COUNT_INS,
  DEFAULT_SHEET_SETTINGS,
  MOST_SHEETS,
  SHEET_PLAYS,
  SHEET_TEMPO,
  sheetName,
  TRANSPOSE_RANGE,
  type ChordSheetEntry,
  type ChordSheetSettings,
  type CountIn,
  type PartLevel,
  type OnlineLink,
  type SavedChordSheet,
} from './types'
import { CHORD_SHEETS_STEPS } from './steps'

export const CHORD_SHEETS_STORAGE_KEY = 'pt-chord-sheets'
export const CHORD_SHEETS_VERSION = 5

export interface ChordSheetsState {
  readonly scratch: ChordSheetEntry
  readonly scratchName: string | null
  readonly sheets: readonly SavedChordSheet[]
  readonly nextId: number
  readonly recent: readonly RecentSheet[]
}

export const IN_HAND = 'in-hand'
type RecentSheet = string
export const MOST_RECENT_SHEETS = 5
export type ChordSheetsStore = StoreApi<ChordSheetsState>

const NEW_SHEET_TEMPO = 100

export const newEntry = (): ChordSheetEntry => ({
  text: sheetToText(emptySheet()),
  draft: null,
  style: defaultStyleId(),
  tempo: NEW_SHEET_TEMPO,
  settings: DEFAULT_SHEET_SETTINGS,
})

const initial = (): ChordSheetsState => ({
  scratch: newEntry(),
  scratchName: null,
  sheets: [],
  nextId: 1,
  recent: [],
})

export const createChordSheetsStore = (saving: SavingOptions = {}): ChordSheetsStore =>
  createSavedStore(
    {
      key: CHORD_SHEETS_STORAGE_KEY,
      version: CHORD_SHEETS_VERSION,
      initial: initial(),
      read: sanitize,
      steps: CHORD_SHEETS_STEPS,
      recover: { discardedBelow: 3, merge: mergeChordSheets },
    },
    saving,
  )

function mergeChordSheets(
  recovered: ChordSheetsState,
  current: ChordSheetsState,
): ChordSheetsState {
  const held = new Map(current.sheets.map((sheet) => [sheet.id, JSON.stringify(sheet)]))
  let next = Math.max(current.nextId, recovered.nextId)
  const added = recovered.sheets.flatMap((sheet): SavedChordSheet[] => {
    const kept = held.get(sheet.id)
    if (kept === undefined) return [sheet]
    if (kept === JSON.stringify(sheet)) return []
    next += 1
    return [{ ...sheet, id: `sheet-${next - 1}` }]
  })
  const untouched = JSON.stringify(current.scratch) === JSON.stringify(newEntry())
  return sanitize({
    scratch: untouched ? recovered.scratch : current.scratch,
    scratchName: untouched ? recovered.scratchName : current.scratchName,
    sheets: [...current.sheets, ...added],
    nextId: next,
    recent: [...current.recent, ...recovered.recent],
  })
}

const between = (value: unknown, min: number, max: number, otherwise: number): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, Math.round(value)))
    : otherwise
const flag = (value: unknown, otherwise: boolean): boolean =>
  typeof value === 'boolean' ? value : otherwise

function partLevel(saved: unknown, otherwise: PartLevel): PartLevel {
  const part = isRecord(saved) ? saved : {}
  return { on: flag(part.on, otherwise.on), level: between(part.level, 0, 100, otherwise.level) }
}

const countIn = (saved: unknown): CountIn =>
  saved === true ? 1 : (COUNT_INS.find((bars) => bars === saved) ?? DEFAULT_SHEET_SETTINGS.countIn)

function readSettings(saved: unknown): ChordSheetSettings {
  const settings = isRecord(saved) ? saved : {}
  const read: ChordSheetSettings = {
    piano: partLevel(settings.piano, DEFAULT_SHEET_SETTINGS.piano),
    bass: partLevel(settings.bass, DEFAULT_SHEET_SETTINGS.bass),
    drums: partLevel(settings.drums, DEFAULT_SHEET_SETTINGS.drums),
    countIn: countIn(settings.countIn),
    click: settings.click === true,
    plays: between(settings.plays, 0, SHEET_PLAYS, DEFAULT_SHEET_SETTINGS.plays),
    volume: between(settings.volume, 0, 100, DEFAULT_SHEET_SETTINGS.volume),
    transpose: between(settings.transpose, TRANSPOSE_RANGE.min, TRANSPOSE_RANGE.max, 0),
  }
  return BAND_PARTS.some((part) => read[part].on)
    ? read
    : { ...read, piano: { ...read.piano, on: true } }
}

function readEntry(saved: unknown): ChordSheetEntry | null {
  if (!isRecord(saved) || typeof saved.text !== 'string') return null
  const sheet = textToSheet(saved.text)
  if (!sheet) return null
  const draft = typeof saved.draft === 'string' ? textToSheet(saved.draft) : null
  return {
    text: sheetToText(sheet),
    draft: draft ? sheetToText(draft) : null,
    style:
      typeof saved.style === 'string' && saved.style.length > 0 ? saved.style : defaultStyleId(),
    tempo: between(saved.tempo, SHEET_TEMPO.min, SHEET_TEMPO.max, NEW_SHEET_TEMPO),
    settings: readSettings(saved.settings),
  }
}

const SHEET_ID = /^sheet-(\d+)$/
const LINK_ID = /^[0-9a-f-]{36}$/

function readOnline(saved: unknown): OnlineLink | null {
  if (!isRecord(saved) || typeof saved.id !== 'string' || !LINK_ID.test(saved.id)) return null
  return {
    id: saved.id,
    canEdit: flag(saved.canEdit, false),
    mine: flag(saved.mine, false),
    revision: between(saved.revision, 0, Number.MAX_SAFE_INTEGER, 0),
    unsent: flag(saved.unsent, false),
  }
}

function sanitize(persisted: unknown): ChordSheetsState {
  const saved = savedObject<ChordSheetsState>(persisted)
  const seen = new Set<string>()
  const sheets = (Array.isArray(saved.sheets) ? saved.sheets : []).flatMap(
    (value: unknown): SavedChordSheet[] => {
      if (!isRecord(value) || typeof value.id !== 'string' || !SHEET_ID.test(value.id)) return []
      const name = typeof value.name === 'string' ? sheetName(value.name) : null
      const entry = readEntry(value)
      if (!name || !entry || seen.has(value.id)) return []
      seen.add(value.id)
      return [{ id: value.id, name, ...entry, online: readOnline(value.online) }]
    },
  )
  const past = Math.max(0, ...sheets.map(({ id }) => Number(SHEET_ID.exec(id)?.[1] ?? 0))) + 1
  return {
    scratch: readEntry(saved.scratch) ?? newEntry(),
    scratchName: typeof saved.scratchName === 'string' ? sheetName(saved.scratchName) : null,
    sheets: sheets.slice(0, MOST_SHEETS),
    nextId: Math.max(between(saved.nextId, 1, Number.MAX_SAFE_INTEGER, 1), past),
    recent: (Array.isArray(saved.recent) ? saved.recent : [])
      .filter(
        (id: unknown, at: number, all: readonly unknown[]): id is string =>
          (id === IN_HAND || (typeof id === 'string' && seen.has(id))) && all.indexOf(id) === at,
      )
      .slice(0, MOST_RECENT_SHEETS),
  }
}
