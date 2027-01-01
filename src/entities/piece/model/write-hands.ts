import type { PlacedNote } from '@piano/music/arrangement'
import {
  OTHER_VOICES,
  TICKS_PER_BEAT,
  beatMarks,
  type Clef,
  type NoteMarks,
  type OtherVoice,
  type RestMarks,
  type Tick,
} from '@piano/music'
import { CLEF_TOKEN, CROSS_MARK, CROSS_UP_MARK, courtesyMark, voiceToken } from './parse-hands'
import { writeMarks } from './note-marks'
import { beatsText } from './beats'
import { pitchText } from './note-text'

const noteText = (n: PlacedNote, onStaff = false) =>
  `${pitchText(n)}${courtesyMark(n.courtesy)}${n.cross === undefined ? '' : onStaff && n.cross === 'above' ? CROSS_UP_MARK : CROSS_MARK}${n.finger === undefined ? '' : `^${n.finger}`}`

const marksText = (n: { readonly marks?: NoteMarks | undefined }): string => {
  const written = n.marks ? writeMarks(n.marks) : ''
  return written === '' ? '' : `[${written}]`
}

export function restTokens(
  from: Tick,
  to: Tick,
  marked: readonly RestMarks[],
): { readonly at: Tick; readonly text: string }[] {
  if (from >= to) return []
  const cuts = marked
    .flatMap((rest) => [rest.startTick, rest.startTick + rest.durationTicks])
    .filter((tick) => tick > from && tick < to)
  const edges = [...new Set([from, ...cuts, to])].sort((a, b) => a - b)
  return edges.slice(1).map((end, i) => {
    const at = edges[i] ?? from
    const rest = marked.find((each) => each.startTick === at)
    return { at, text: `r/${beatsText(end - at)}${rest ? marksText(rest) : ''}` }
  })
}

export const voiceRestText = (rest: RestMarks, voice: OtherVoice): string =>
  `${voiceToken(voice)}r/${beatsText(rest.durationTicks)}@${beatsText(rest.startTick + TICKS_PER_BEAT)}${marksText(rest)}`

export function heldTokens(
  notes: readonly PlacedNote[],
  marked: readonly RestMarks[],
  written: ReadonlySet<Tick>,
): { readonly at: Tick; readonly text: string }[] {
  const unwritten = marked.filter(
    (rest, i) =>
      !written.has(rest.startTick) &&
      marked.findIndex((each) => each.startTick === rest.startTick) === i,
  )
  return unwritten.flatMap((rest) => {
    const marks = beatMarks([rest.marks])
    const held =
      notes.some(
        (n) => n.startTick < rest.startTick && rest.startTick < n.startTick + n.durationTicks,
      ) && !notes.some((n) => n.startTick === rest.startTick)
    if (!held || !marks) return []
    return [
      {
        at: rest.startTick,
        text: `r/${beatsText(rest.durationTicks)}@${beatsText(rest.startTick + TICKS_PER_BEAT)}${marksText({ marks })}`,
      },
    ]
  })
}

export function chordsOf(notes: readonly PlacedNote[]): PlacedNote[][] {
  const chords = new Map<string, PlacedNote[]>()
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

export const chordText = (
  chord: readonly PlacedNote[],
  first: PlacedNote,
  at: boolean,
  onStaff = false,
): string =>
  `${chord.map((n) => noteText(n, onStaff)).join('+')}/${beatsText(first.durationTicks)}` +
  (at ? `@${beatsText(first.startTick + TICKS_PER_BEAT)}` : '') +
  marksText(first)

function barText(
  notes: readonly PlacedNote[],
  barTicks: Tick,
  marked: readonly RestMarks[] = [],
): string {
  const later = OTHER_VOICES.flatMap((voice) =>
    chordsOf(notes.filter((n) => n.voice === voice)).flatMap((chord) => {
      const [first] = chord
      return first ? [`${voiceToken(voice)}${chordText(chord, first, true)}`] : []
    }),
  )
  const first = notes.filter((n) => n.voice === undefined)
  const firstMarked = marked.filter((rest) => rest.voice === undefined)
  const laterMarked = marked.flatMap((rest) =>
    rest.voice === undefined ? [] : [voiceRestText(rest, rest.voice)],
  )
  return [firstVoiceText(first, barTicks, firstMarked), ...laterMarked, ...later].join(' ')
}

function firstVoiceText(
  notes: readonly PlacedNote[],
  barTicks: Tick,
  marked: readonly RestMarks[],
): string {
  if (notes.length === 0 && marked.length === 0) return `r/${beatsText(barTicks)}`
  const tokens: string[] = []
  const rested = new Set<Tick>()
  const rest = (from: Tick, to: Tick) => {
    for (const { at, text } of restTokens(from, to, marked)) {
      tokens.push(text)
      rested.add(at)
    }
  }
  let running: Tick = 0
  for (const chord of chordsOf(notes)) {
    const [first] = chord
    if (!first) continue
    rest(running, first.startTick)
    tokens.push(chordText(chord, first, first.startTick < running))
    running = first.startTick + first.durationTicks
  }
  if (marked.some(({ startTick }) => startTick >= running)) rest(running, barTicks)
  tokens.push(...heldTokens(notes, marked, rested).map((held) => held.text))
  return tokens.join(' ')
}

export function writeOssia(
  bars: readonly (readonly PlacedNote[])[],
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
  bars: readonly (readonly PlacedNote[])[],
  barTicks: readonly Tick[],
  clefs: readonly (Clef | undefined)[] = [],
  rests: readonly (readonly RestMarks[])[] = [],
): string {
  return bars
    .map((bar, i) => {
      const clef = clefs[i]
      const text = barText(bar, barTicks[i] ?? 0, rests[i])
      return clef ? `${CLEF_TOKEN}${clef} ${text}` : text
    })
    .join(' | ')
}
