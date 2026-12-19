import {
  NOTE_VOICES,
  voiceField,
  voiceOf,
  voiceStem,
  type ChordRole,
  type Finger,
  type Midi,
  type NoteLyrics,
  type NoteMarks,
  type OtherVoice,
  type SpelledNote,
  type Tick,
  type Crossing,
} from '@/shared/lib/music'
import type { Stem } from './types'

export interface BarNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly finger?: Finger
  readonly cross?: Crossing
  readonly courtesy?: true
  readonly role?: ChordRole
  readonly marks?: NoteMarks
  readonly lyrics?: NoteLyrics
  readonly tiedFrom: boolean
  readonly tiedTo: boolean
  readonly start: Tick
}

export interface BarChord {
  readonly start: Tick
  readonly end: Tick
  readonly notes: readonly BarNote[]
  readonly voice?: OtherVoice
}

export interface VoiceChords {
  readonly chords: readonly BarChord[]
  readonly stem: Stem
  readonly voice?: OtherVoice
}

const MAX_VOICES = 2

const top = (chord: BarChord) => Math.max(...chord.notes.map((n) => n.midi))
const endOf = (voice: readonly BarChord[]) => voice.at(-1)?.end ?? 0
const meanPitch = (voice: readonly BarChord[]) => {
  const keys = voice.flatMap((chord) => chord.notes.map((n) => n.midi))
  return keys.reduce((sum, key) => sum + key, 0) / keys.length
}

function oneVoice(chords: readonly BarChord[]): BarChord[] {
  const ticks = [...new Set(chords.flatMap((chord) => [chord.start, chord.end]))].sort(
    (a, b) => a - b,
  )
  return ticks.slice(1).flatMap((to, i): BarChord[] => {
    const from = ticks[i] ?? to
    const sounding = chords.filter((chord) => chord.start <= from && chord.end >= to)
    const first = sounding[0]
    if (!first) return []
    const notes = new Map<Midi, BarNote>()
    for (const chord of sounding)
      for (const n of chord.notes)
        if (!notes.has(n.midi))
          notes.set(n.midi, {
            ...n,
            tiedFrom: n.tiedFrom || chord.start < from,
            tiedTo: chord.end > to || n.tiedTo,
          })
    return [
      {
        start: from,
        end: to,
        notes: [...notes.values()].sort((a, b) => a.midi - b.midi),
        ...(first.voice ? { voice: first.voice } : {}),
      },
    ]
  })
}

export function separateVoices(chords: readonly BarChord[]): VoiceChords[] {
  const ordered = [...chords].sort((a, b) => a.start - b.start || top(b) - top(a))
  if (ordered.some((chord) => chord.voice !== undefined)) {
    const written = NOTE_VOICES.flatMap((voice) => {
      const chords = oneVoice(ordered.filter((chord) => voiceOf(chord) === voice))
      return chords.length === 0 ? [] : [{ chords, stem: voiceStem(voice), ...voiceField(voice) }]
    })
    return written.length === 1 ? written.map((voice) => ({ ...voice, stem: 'auto' })) : written
  }
  const voices: BarChord[][] = []
  for (const chord of ordered) {
    const free = voices.find((voice) => endOf(voice) <= chord.start)
    if (free) free.push(chord)
    else if (voices.length < MAX_VOICES) voices.push([chord])
    else voices.reduce((a, b) => (endOf(b) < endOf(a) ? b : a)).push(chord)
  }
  const [first, second] = voices.filter((voice) => voice.length > 0).map(oneVoice)
  if (!first) return []
  if (!second) return [{ chords: first, stem: 'auto' }]
  const [one, two] = meanPitch(first) >= meanPitch(second) ? [first, second] : [second, first]
  const oneUp = meanPitch(one) >= meanPitch(two)
  return [
    { chords: one, stem: oneUp ? 'up' : 'down' },
    { chords: two, stem: oneUp ? 'down' : 'up' },
  ]
}
