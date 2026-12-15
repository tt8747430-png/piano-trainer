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
} from '@/shared/lib/music'
import type { Stem } from './types'

export interface BarNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly finger?: Finger
  readonly cross?: true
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

const endingAt = (chord: BarChord, end: Tick): BarNote[] =>
  chord.notes.map((n) => ({ ...n, tiedTo: n.tiedTo && chord.end === end }))

function place(voice: BarChord[], chord: BarChord) {
  const last = voice.at(-1)
  if (!last || last.end <= chord.start) {
    voice.push(chord)
    return
  }
  if (last.start === chord.start) {
    const end = Math.min(last.end, chord.end)
    const kept = endingAt(last, end)
    const joined = endingAt(chord, end).filter((n) => !kept.some((other) => other.midi === n.midi))
    voice[voice.length - 1] = {
      ...last,
      end,
      notes: [...kept, ...joined].sort((a, b) => a.midi - b.midi),
    }
    return
  }
  voice[voice.length - 1] = { ...last, end: chord.start, notes: endingAt(last, chord.start) }
  voice.push(chord)
}

function oneVoice(chords: readonly BarChord[]): BarChord[] {
  const voice: BarChord[] = []
  for (const chord of chords) place(voice, chord)
  return voice
}

export function separateVoices(chords: readonly BarChord[]): VoiceChords[] {
  const ordered = [...chords].sort((a, b) => a.start - b.start || top(b) - top(a))
  if (ordered.some((chord) => chord.voice !== undefined))
    return NOTE_VOICES.flatMap((voice) => {
      const chords = oneVoice(ordered.filter((chord) => voiceOf(chord) === voice))
      return chords.length === 0 ? [] : [{ chords, stem: voiceStem(voice), ...voiceField(voice) }]
    })
  const voices: BarChord[][] = []
  for (const chord of ordered) {
    const free = voices.find((voice) => endOf(voice) <= chord.start)
    if (free) free.push(chord)
    else if (voices.length < MAX_VOICES) voices.push([chord])
    else
      place(
        voices.reduce((a, b) => (endOf(b) < endOf(a) ? b : a)),
        chord,
      )
  }
  const [first, second] = voices.filter((voice) => voice.length > 0)
  if (!first) return []
  if (!second) return [{ chords: first, stem: 'auto' }]
  const [one, two] = meanPitch(first) >= meanPitch(second) ? [first, second] : [second, first]
  const oneUp = meanPitch(one) >= meanPitch(two)
  return [
    { chords: one, stem: oneUp ? 'up' : 'down' },
    { chords: two, stem: oneUp ? 'down' : 'up' },
  ]
}
