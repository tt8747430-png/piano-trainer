import type { PlacedNote } from '@piano/music/arrangement'
import {
  ELISION,
  TICKS_PER_BEAT,
  voiceOf,
  type NoteLyrics,
  type NoteVoice,
  type Tick,
} from '@piano/music'
import { copyNotes, pasteNotes, withoutLines } from './clip'
import { totalTicks, versesTogether, type Draft, type NoteLayer } from '@/entities/piece'
import { placesShifted } from './layout-places'
import { doublesJoined, notesOf, withNotes } from './notes'
import type { TickSpan } from './state'

export const GRID_STEPS = [
  TICKS_PER_BEAT / 32,
  TICKS_PER_BEAT / 16,
  TICKS_PER_BEAT / 8,
  TICKS_PER_BEAT / 4,
  TICKS_PER_BEAT / 2,
  TICKS_PER_BEAT,
  TICKS_PER_BEAT * 2,
  TICKS_PER_BEAT * 4,
] as const satisfies readonly Tick[]

export const GRID_VALUES = [128, 64, 32, 16, 8, 4, 2, 1] as const

export const isGridStep = (tick: Tick): boolean => GRID_STEPS.some((step) => step === tick)

export const DEFAULT_GRID: Tick = TICKS_PER_BEAT / 2

export function nextGrid(grid: Tick, direction: -1 | 1): Tick {
  const index = GRID_STEPS.findIndex((step) => step >= grid)
  const here = index < 0 ? GRID_STEPS.length - 1 : index
  return GRID_STEPS[Math.max(0, Math.min(GRID_STEPS.length - 1, here + direction))] ?? grid
}

export function movedByGrid(
  draft: Draft,
  layer: NoteLayer,
  span: TickSpan,
  by: Tick,
  chosen: (n: PlacedNote) => boolean = ({ startTick }) =>
    startTick >= span.from && startTick < span.to,
): Draft | null {
  const to = span.from + by
  if (to < 0 || by === 0) return null
  const clip = copyNotes(draft, layer, span, { chosen })
  if (clip.notes.length === 0) return null
  const kept = notesOf(draft, layer).filter((n) => !chosen(n))
  const lifted = withoutLines(withNotes(draft, layer, kept), layer, span.from, clip)
  return placesShifted(pasteNotes(lifted, layer, to, clip, false).draft, layer, span, by)
}

const sungInTurn = (lyrics: NoteLyrics, later: NoteLyrics): NoteLyrics =>
  versesTogether(lyrics, later).map((sung, verse) => {
    const [first, second] = [lyrics[verse], later[verse]]
    return first && second
      ? { ...second, text: `${first.text}${first.hyphen ? '' : ELISION}${second.text}` }
      : sung
  })

function withSyllablesMet(
  before: readonly PlacedNote[],
  after: readonly PlacedNote[],
  chordOf: (n: PlacedNote) => string,
): readonly PlacedNote[] {
  const met = new Map<string, Map<Tick, NoteLyrics>>()
  before.forEach((was, i) => {
    const now = after[i]
    if (!now || !was.lyrics) return
    const sung = met.get(chordOf(now)) ?? new Map<Tick, NoteLyrics>()
    sung.set(was.startTick, versesTogether(sung.get(was.startTick), was.lyrics))
    met.set(chordOf(now), sung)
  })
  const joined = new Map(
    [...met]
      .filter(([, sung]) => sung.size > 1)
      .map(([chord, sung]) => [
        chord,
        [...sung]
          .sort(([a], [b]) => a - b)
          .map(([, lyrics]) => lyrics)
          .reduce(sungInTurn),
      ]),
  )
  if (joined.size === 0) return after
  const bearers = new Map(after.filter((n) => n.lyrics).map((n) => [chordOf(n), n]))
  return after.map((n) => {
    const lyrics = joined.get(chordOf(n))
    if (!lyrics || !n.lyrics) return n
    const { lyrics: _lyrics, ...wordless } = n
    return bearers.get(chordOf(n)) === n ? { ...n, lyrics } : wordless
  })
}

export function requantized(draft: Draft, layer: NoteLayer, span: TickSpan, step: Tick): Draft {
  const songEnd = totalTicks(draft)
  const lastStart = (Math.ceil(songEnd / step) - 1) * step
  const snap = (tick: Tick) => Math.round(tick / step) * step
  const startOf = (n: PlacedNote) => Math.min(snap(n.startTick), lastStart)
  const notes = notesOf(draft, layer)
  const chosen = (n: PlacedNote) => n.startTick >= span.from && n.startTick < span.to
  const chords = new Map<string, { voice: NoteVoice; at: Tick; end: Tick; fixed: boolean }>()
  const chordKey = (n: PlacedNote, at: Tick) => `${voiceOf(n)} ${at}`
  for (const n of notes) {
    const own = n.startTick + n.durationTicks
    const at = chosen(n) ? startOf(n) : n.startTick
    const end = chosen(n) ? Math.min(Math.max(snap(own), at + step), songEnd) : own
    const chord = chords.get(chordKey(n, at))
    if (!chord) chords.set(chordKey(n, at), { voice: voiceOf(n), at, end, fixed: !chosen(n) })
    else if (!chosen(n)) Object.assign(chord, { end, fixed: true })
    else if (!chord.fixed) chord.end = Math.max(chord.end, end)
  }
  const inOrder = [...chords.values()].toSorted((a, b) => a.voice - b.voice || a.at - b.at)
  inOrder.forEach((chord, i) => {
    const after = inOrder[i + 1]
    if (after?.voice === chord.voice) chord.end = Math.min(chord.end, after.at)
  })
  const snapped = notes.map((n) => {
    if (!chosen(n)) return n
    const startTick = startOf(n)
    const end = chords.get(chordKey(n, startTick))?.end ?? startTick + step
    return startTick === n.startTick && end - startTick === n.durationTicks
      ? n
      : { ...n, startTick, durationTicks: end - startTick }
  })
  const sung = withSyllablesMet(notes, snapped, (n) => chordKey(n, n.startTick))
  return withNotes(draft, layer, doublesJoined(sung))
}
