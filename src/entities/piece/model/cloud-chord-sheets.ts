import { isRecord } from '@/shared/lib'
import { textToSheet } from '@/shared/lib/arrangement'
import { CHORD_SHEETS_STEPS, CHORD_SHEETS_VERSION } from './chord-sheets-save'
import { chordSheetsBecomeSongs } from './chord-sheets-step'
import { chordTrackOf } from './chord-track'
import { PIECES_STEPS } from './steps'

export interface VersionedSave {
  readonly state: unknown
  readonly version: number
}

type Steps = Readonly<Record<number, (saved: unknown) => unknown>>

function forward(save: VersionedSave, to: number, steps: Steps): unknown {
  let state = save.state
  for (let version = save.version; version < to; version += 1) {
    const step = steps[version]
    if (!step) return undefined
    state = step(state)
  }
  return save.version > to ? undefined : state
}

const isText = (value: unknown): value is string => typeof value === 'string'

function heldTracks(pieces: Record<string, unknown>): Set<string> {
  const songs: unknown[] = Array.isArray(pieces.songs) ? pieces.songs : []
  return new Set(
    songs.flatMap((song) => {
      if (!isRecord(song) || !isText(song.title) || !Array.isArray(song.flows)) return []
      const [flow] = song.flows
      const music = isRecord(flow) && isRecord(flow.music) ? flow.music : null
      return music ? [JSON.stringify([song.title, music.key, music.meter, music.lines])] : []
    }),
  )
}

function sheetTrack(sheet: unknown): string | null {
  if (!isRecord(sheet) || !isText(sheet.name) || !isText(sheet.text)) return null
  const read = textToSheet(sheet.text)
  const track = read ? chordTrackOf(read) : null
  return track ? JSON.stringify([sheet.name.trim(), track.key, track.meter, track.lines]) : null
}

export function cloudChordSheetsTakenIn(
  pieces: VersionedSave | null,
  sheets: VersionedSave,
  version: number,
): VersionedSave | null {
  const taken = forward(sheets, CHORD_SHEETS_VERSION, CHORD_SHEETS_STEPS)
  const held = pieces ? forward(pieces, version, PIECES_STEPS) : {}
  if (!isRecord(taken) || !isRecord(held)) return null
  const kept = heldTracks(held)
  const fresh = (Array.isArray(taken.sheets) ? taken.sheets : []).filter((sheet: unknown) => {
    const track = sheetTrack(sheet)
    return track !== null && !kept.has(track)
  })
  if (fresh.length === 0) return null
  const { scratch: _scratch, scratchName: _name, ...rest } = taken
  return {
    state: chordSheetsBecomeSongs({ ...held, chordSheets: { ...rest, sheets: fresh } }),
    version,
  }
}
