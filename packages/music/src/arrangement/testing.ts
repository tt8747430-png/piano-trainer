import {
  midi,
  noteName,
  parseChordSymbol,
  parseKey,
  parseNoteInOctave,
  TICKS_PER_BEAT,
  writtenOctave,
  type Key,
  type Midi,
  type NoteMarks,
  type SpelledNote,
} from '@piano/music'
import type { ChordSheet } from './chord-sheet'
import { textToSheet } from './chord-sheet-text'
import { parseFigure } from './figure'
import type { ChartChord, EventFigure, EventPattern, PerformanceNote, PlacedNote } from './types'

export function sheetNamed(text: string): ChordSheet {
  const sheet = textToSheet(text)
  if (!sheet) throw new Error(`not a chord sheet: ${text}`)
  return sheet
}

export function keyNamed(text: string): Key {
  const key = parseKey(text)
  if (!key) throw new Error(`not a key: ${text}`)
  return key
}

export const chordNamed = (symbol: string, beats: number): ChartChord => ({
  ...parseChordSymbol(symbol),
  beats,
})

export function noteAt(name: string, beat: number, beats: number, marks?: NoteMarks): PlacedNote {
  const placed = parseNoteInOctave(name)
  if (!placed) throw new Error(`not a note: ${name}`)
  return {
    midi: midi(placed.midi),
    spelled: placed.note,
    startTick: Math.round(beat * TICKS_PER_BEAT),
    durationTicks: Math.round(beats * TICKS_PER_BEAT),
    ...(marks ? { marks } : {}),
  }
}

const SILENT: EventFigure = { kind: 'events', events: [] }

const figureOf = (text: string | undefined): EventFigure =>
  text === undefined ? SILENT : { kind: 'events', events: parseFigure(text) }

export const patternOf = (hands: { rh?: string; lh?: string } = {}): EventPattern => ({
  id: 'pattern',
  rh: figureOf(hands.rh),
  lh: figureOf(hands.lh),
})

const inBeats = (ticks: number): number => Math.round((ticks / TICKS_PER_BEAT) * 1000) / 1000

export const pitchName = (n: { readonly midi: Midi; readonly spelled: SpelledNote }): string =>
  `${noteName(n.spelled)}${writtenOctave(n.midi, n.spelled)}`

export const soundOf = (n: PerformanceNote): string =>
  `${pitchName(n)} ${inBeats(n.startTick)}+${inBeats(n.durationTicks)}${n.heldFrom === undefined ? '' : ' held'}`
