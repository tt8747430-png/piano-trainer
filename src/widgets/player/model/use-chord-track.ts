import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import type { WatchChanges } from '@piano/ui'
import {
  chordTrackOf,
  chordTrackOfSong,
  defaultBand,
  sheetOfTrack,
  usePieces,
  usePiecesStoreApi,
  type ChordTrack,
  type PiecesStore,
  type PersonalSong,
  type SongBand,
} from '@/entities/piece'
import { editTrack, setTrackBand, setTrackTempo } from '@/features/manage-items'
import {
  emptySheet,
  sheetToText,
  textToSheet,
  transposeSheet,
  type ChordSheet,
} from '@piano/music/arrangement'
import type { Chord } from '@piano/music'
import { bandOfChoice, choiceBefore, type StyleChoice } from './band-parts'
import { asWritten, editTransposed } from './edit-transposed'
import { shareSections } from './shared-sheet'

interface Step {
  readonly text: string
  readonly style?: StyleChoice
}
interface History {
  undo: Step[]
  redo: Step[]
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
  const made: History = { undo: [], redo: [] }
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
  readonly draft: boolean
  edit(change: (sheet: ChordSheet) => ChordSheet, style?: StyleChoice): void
  editShown(change: (sheet: ChordSheet) => ChordSheet): void
  written(chord: Chord): Chord
  setBand(change: Partial<SongBand>): void
  setTempo(tempo: number): void
  undo(): void
  redo(): void
  readonly canUndo: boolean
}

interface Held {
  readonly track: ChordTrack
  readonly band: SongBand
  readonly tempo: number
  readonly draft: boolean
}

type Tracks = ReturnType<PiecesStore['getState']>['chordTracks']

function heldOf(
  id: string | undefined,
  inHand: Tracks['inHand'],
  song: PersonalSong | undefined,
  draft: ChordTrack | undefined,
): Held | null {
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
}

const sheetOf = (track: ChordTrack | undefined): ChordSheet =>
  (track ? sheetOfTrack(track) : null) ?? emptySheet()

function useHeld(id: string | undefined): Held | null {
  const inHand = usePieces((state) => state.chordTracks.inHand)
  const song = usePieces((state) =>
    id === undefined ? undefined : state.songs.find((each) => each.id === id),
  )
  const draft = usePieces((state) => (id === undefined ? undefined : state.chordTracks.drafts[id]))
  return useMemo(() => heldOf(id, inHand, song, draft), [id, inHand, song, draft])
}

function trackActs(store: PiecesStore, id: string | undefined) {
  const key = id ?? UNSAVED
  const now = () => {
    const { songs, chordTracks } = store.getState()
    const song = songs.find((each) => each.id === id)
    const held = heldOf(
      id,
      chordTracks.inHand,
      song,
      id === undefined ? undefined : chordTracks.drafts[id],
    )
    return held && { sheet: sheetOf(held.track), band: held.band }
  }
  const keep = (next: ChordSheet, band: SongBand, style: StyleChoice | undefined): boolean => {
    const written = chordTrackOf(next)
    if (!written) return false
    editTrack(store, id, written)
    if (style !== undefined) setTrackBand(store, id, bandOfChoice(style, band))
    return true
  }
  const stepOf = (sheet: ChordSheet, band: SongBand, style: StyleChoice | undefined): Step => ({
    text: sheetToText(sheet),
    ...(style === undefined ? {} : { style: choiceBefore(style, band) }),
  })
  return {
    write(change: (sheet: ChordSheet) => ChordSheet, style?: StyleChoice) {
      const was = now()
      if (!was) return
      const before = stepOf(was.sheet, was.band, style)
      const next = change(was.sheet)
      if (before.text === sheetToText(next) || !keep(next, was.band, style)) return
      const history = historyOf(key)
      history.undo = [...history.undo, before].slice(-DEPTH)
      history.redo = []
      changed()
    },
    step(from: 'undo' | 'redo') {
      const history = historyOf(key)
      const to = from === 'undo' ? 'redo' : 'undo'
      const taken = history[from].at(-1)
      const restored = taken && textToSheet(taken.text)
      const was = now()
      if (!restored || !was) return
      history[from] = history[from].slice(0, -1)
      history[to] = [...history[to], stepOf(was.sheet, was.band, taken.style)]
      keep(restored, was.band, taken.style)
      changed()
    },
  }
}

export function useChordTrack(id: string | undefined): ChordTrackInHand | null {
  const store = usePiecesStoreApi()
  const held = useHeld(id)
  const key = id ?? UNSAVED
  const history = useSyncExternalStore(watchChordTracks, () => historyOf(key))
  const undos = useSyncExternalStore(watchChordTracks, () => historyOf(key).undo.length)
  const track = held?.track
  const sheet = useMemo(() => sheetOf(track), [track])
  const transpose = held?.band.transpose ?? 0
  const shown = useMemo(() => shareSections(transposeSheet(sheet, transpose)), [sheet, transpose])
  const acts = useMemo(() => trackActs(store, id), [store, id])
  const open = useRef(key)
  useEffect(() => {
    if (open.current === key) return
    open.current = key
    changed()
  }, [key])
  const written = useCallback((chord: Chord) => asWritten(chord, shown, sheet), [shown, sheet])
  if (!held) return null
  return {
    history,
    sheet,
    shown,
    band: held.band,
    tempo: held.tempo,
    draft: held.draft,
    edit: acts.write,
    editShown: (change) => acts.write((own) => editTransposed(own, transpose, change)),
    written,
    setBand: (change) => setTrackBand(store, id, change),
    setTempo: (tempo) => setTrackTempo(store, id, tempo),
    undo: () => acts.step('undo'),
    redo: () => acts.step('redo'),
    canUndo: undos > 0,
  }
}
