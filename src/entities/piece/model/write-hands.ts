import type { HandNote } from '@/shared/lib/arrangement'
import {
  NOTE_VOICES,
  TICKS_PER_BEAT,
  type Clef,
  type OtherVoice,
  type Tick,
} from '@/shared/lib/music'
import { CLEF_TOKEN, COURTESY_MARK, CROSS_MARK, voiceToken } from './parse-hands'
import { pitchText } from './music'
import { writeMarks } from './note-marks'
import { beatsText } from './write-chart'

const OTHER_VOICES = NOTE_VOICES.filter((voice): voice is OtherVoice => voice !== 1)

const noteText = (n: HandNote) =>
  `${pitchText(n)}${n.courtesy ? COURTESY_MARK : ''}${n.cross ? CROSS_MARK : ''}${n.finger === undefined ? '' : `^${n.finger}`}`

const marksText = (n: HandNote): string => {
  const written = n.marks ? writeMarks(n.marks) : ''
  return written === '' ? '' : `[${written}]`
}

function chordsOf(notes: readonly HandNote[]): HandNote[][] {
  const chords = new Map<string, HandNote[]>()
  for (const n of notes) {
    const id = `${n.startTick} ${n.durationTicks} ${marksText(n)} ${n.voice ?? 1}`
    chords.set(id, [...(chords.get(id) ?? []), n])
  }
  return [...chords.values()]
    .map((chord) => chord.sort((a, b) => a.midi - b.midi))
    .sort(
      ([a], [b]) =>
        (a?.startTick ?? 0) - (b?.startTick ?? 0) ||
        (b?.durationTicks ?? 0) - (a?.durationTicks ?? 0),
    )
}

const chordText = (chord: readonly HandNote[], first: HandNote, at: boolean): string =>
  `${chord.map(noteText).join('+')}/${beatsText(first.durationTicks)}` +
  (at ? `@${beatsText(first.startTick + TICKS_PER_BEAT)}` : '') +
  marksText(first)

function barText(notes: readonly HandNote[], barTicks: Tick): string {
  const later = OTHER_VOICES.flatMap((voice) =>
    chordsOf(notes.filter((n) => n.voice === voice)).flatMap((chord) => {
      const [first] = chord
      return first ? [`${voiceToken(voice)}${chordText(chord, first, true)}`] : []
    }),
  )
  const first = notes.filter((n) => n.voice === undefined)
  return [firstVoiceText(first, barTicks), ...later].join(' ')
}

function firstVoiceText(notes: readonly HandNote[], barTicks: Tick): string {
  if (notes.length === 0) return `r/${beatsText(barTicks)}`
  const tokens: string[] = []
  let running: Tick = 0
  for (const chord of chordsOf(notes)) {
    const [first] = chord
    if (!first) continue
    if (first.startTick > running) tokens.push(`r/${beatsText(first.startTick - running)}`)
    tokens.push(chordText(chord, first, first.startTick < running))
    running = first.startTick + first.durationTicks
  }
  return tokens.join(' ')
}

export function writeOssia(
  bars: readonly (readonly HandNote[])[],
  barTicks: readonly Tick[],
): string {
  let heldTo: Tick = 0
  let start: Tick = 0
  return bars
    .map((bar, i) => {
      const ticks = barTicks[i] ?? 0
      const sounds = bar.length > 0 || heldTo > start
      for (const n of bar) heldTo = Math.max(heldTo, start + n.startTick + n.durationTicks)
      start += ticks
      return sounds ? barText(bar, ticks) : '-'
    })
    .join(' | ')
}

export function writeHand(
  bars: readonly (readonly HandNote[])[],
  barTicks: readonly Tick[],
  clefs: readonly (Clef | undefined)[] = [],
): string {
  return bars
    .map((bar, i) => {
      const clef = clefs[i]
      const text = barText(bar, barTicks[i] ?? 0)
      return clef ? `${CLEF_TOKEN}${clef} ${text}` : text
    })
    .join(' | ')
}
