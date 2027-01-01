import { useCallback, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import type { WatchChanges } from '@piano/ui'
import {
  chordTrackOf,
  chordTrackOfSong,
  defaultBand,
  sheetOfTrack,
  usePieces,
  usePiecesStoreApi,
  type ChordTrack,
  type SongBand,
} from '@/entities/piece'
import { editTrack, setTrackBand, setTrackTempo } from '@/features/manage-items'
import {
  eachChord,
  emptySheet,
  sheetToText,
  textToSheet,
  transposeChord,
  transposeSheet,
  type ChordSheet,
} from '@piano/music/arrangement'
import type { Chord } from '@piano/music'
import { shareSections } from './shared-sheet'

interface History {
  undo: string[]
  redo: string[]
}
const histories = new Map<string, History>()
const listeners = new Set<() => void>()
const changed = () => listeners.forEach((listener) => listener())
export const watchChordTracks: WatchChanges = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const historyOf = (id: string): History => {
  const kept = histories.get(id)
  if (kept) return kept
  const made = { undo: [], redo: [] }
  histories.set(id, made)
  return made
}
const DEPTH = 100
const UNSAVED = ''

export function setHistoryAside(): () => void {
  const kept = historyOf(UNSAVED)
  histories.delete(UNSAVED)
  changed()
  return () => {
    histories.set(UNSAVED, kept)
    changed()
  }
}

export interface ChordTrackInHand {
  readonly history: History
  readonly sheet: ChordSheet
  readonly shown: ChordSheet
  readonly band: SongBand
  readonly tempo: number
  readonly saved: boolean
  readonly draft: boolean
  edit(change: (sheet: ChordSheet) => ChordSheet): void
  editShown(change: (sheet: ChordSheet) => ChordSheet): void
  written(chord: Chord): Chord
  setBand(change: Partial<SongBand>): void
  setTempo(tempo: number): void
  undo(): void
  redo(): void
  readonly canUndo: boolean
  readonly canRedo: boolean
}

interface Held {
  readonly track: ChordTrack
  readonly band: SongBand
  readonly tempo: number
  readonly draft: boolean
}

function useHeld(id: string | undefined): Held | null {
  const inHand = usePieces((state) => state.chordTracks.inHand)
  const song = usePieces((state) =>
    id === undefined ? undefined : state.songs.find((each) => each.id === id),
  )
  const draft = usePieces((state) => (id === undefined ? undefined : state.chordTracks.drafts[id]))
  return useMemo(() => {
    if (id === undefined)
      return { track: inHand, band: inHand.band, tempo: inHand.tempo, draft: false }
    const track = song ? chordTrackOfSong(song) : null
    if (!song || !track) return null
    return {
      track: draft ?? track,
      band: song.band ?? defaultBand(),
      tempo: song.tempo,
      draft: draft !== undefined,
    }
  }, [id, inHand, song, draft])
}

export function useChordTrack(id: string | undefined): ChordTrackInHand | null {
  const store = usePiecesStoreApi()
  const held = useHeld(id)
  const key = id ?? UNSAVED
  const history = useSyncExternalStore(watchChordTracks, () => historyOf(key))
  const version = useSyncExternalStore(
    watchChordTracks,
    () => `${historyOf(key).undo.length}/${historyOf(key).redo.length}`,
  )
  const track = held?.track
  const sheet = useMemo(() => (track ? sheetOfTrack(track) : null) ?? emptySheet(), [track])
  const transpose = held?.band.transpose ?? 0
  const shown = useMemo(() => shareSections(transposeSheet(sheet, transpose)), [sheet, transpose])
  const latest = useRef(sheet)
  useLayoutEffect(() => {
    latest.current = sheet
  }, [sheet])
  const keep = useCallback(
    (next: ChordSheet): boolean => {
      const written = chordTrackOf(next)
      if (!written) return false
      editTrack(store, id, written)
      return true
    },
    [store, id],
  )
  const write = useCallback(
    (next: ChordSheet) => {
      const before = sheetToText(latest.current)
      if (before === sheetToText(next) || !keep(next)) return
      const history = historyOf(key)
      history.undo = [...history.undo, before].slice(-DEPTH)
      history.redo = []
      latest.current = next
      changed()
    },
    [keep, key],
  )
  const written = useCallback(
    (chord: Chord) =>
      transpose === 0 ? chord : transposeChord(chord, shown.key.tonic, sheet.key.tonic),
    [transpose, shown.key.tonic, sheet.key.tonic],
  )
  const step = useCallback(
    (from: 'undo' | 'redo') => {
      const history = historyOf(key)
      const to = from === 'undo' ? 'redo' : 'undo'
      const text = history[from].at(-1)
      const restored = text === undefined ? null : textToSheet(text)
      if (!restored) return
      history[from] = history[from].slice(0, -1)
      history[to] = [...history[to], sheetToText(latest.current)]
      latest.current = restored
      keep(restored)
      changed()
    },
    [keep, key],
  )
  if (!held) return null
  const [undos = 0, redos = 0] = version.split('/').map(Number)
  return {
    history,
    sheet,
    shown,
    band: held.band,
    tempo: held.tempo,
    saved: id !== undefined,
    draft: held.draft,
    edit: (change) => write(change(latest.current)),
    editShown: (change) => {
      const own = latest.current
      const moved = change(transposeSheet(own, transpose))
      write({
        ...moved,
        key: own.key,
        sections: moved.sections.map((section) =>
          eachChord(section, (each) => ({ ...each, chord: written(each.chord) })),
        ),
      })
    },
    written,
    setBand: (change) => setTrackBand(store, id, change, held.band),
    setTempo: (tempo) => setTrackTempo(store, id, tempo),
    undo: () => step('undo'),
    redo: () => step('redo'),
    canUndo: undos > 0,
    canRedo: redos > 0,
  }
}
