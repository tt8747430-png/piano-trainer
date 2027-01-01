import { isStruck, type Performance } from '@piano/music/arrangement'
import { partitionPoint, TICKS_PER_BEAT, type Midi, type Tick } from '@piano/music'
import { staffOf } from '@piano/music/notation'
import type { Take, TakeNote } from './types'
import { takeBarCount } from './bars'

type Played = Pick<Performance, 'notes' | 'bars'>

type Verdict = 'right' | 'wrong' | 'missed' | 'early' | 'late'

interface NoteVerdict {
  readonly tick: Tick
  readonly midi: Midi
  readonly verdict: Verdict
  readonly by?: number
  readonly penalty: number
}

export interface Feedback {
  readonly notes: readonly NoteVerdict[]
  readonly counts: Readonly<Record<Verdict, number>>
  readonly percent: number
}

const ON_BEAT = 0.1
const ON_BEAT_MS = { least: 40, most: 120 } as const
const CLOSE = 0.25
const PENALTY = { close: 0.33, off: 0.66, wrong: 1 } as const
const WHOLE_FROM = 96

export const onBeatMs = (tempo: number): number =>
  Math.min(ON_BEAT_MS.most, Math.max(ON_BEAT_MS.least, (ON_BEAT * 60_000) / tempo))

interface Due {
  readonly tick: Tick
  readonly midi: Midi
  readonly at: number
}

function barsRecorded(bars: Played['bars'], take: Take): number[] {
  const { written } = take
  if (!written) return Array.from({ length: takeBarCount(take) }, (_, at) => take.fromBar - 1 + at)
  let last = -1
  return written.map((printed) => {
    const is = (index: number) => (bars[index]?.written ?? index) === printed
    const later = bars.findIndex((_, index) => index > last && is(index))
    last = later < 0 ? bars.findIndex((_, index) => is(index)) : later
    return last
  })
}

function dueNotes(performance: Played, take: Take): Due[] {
  const { staves } = take
  const barOf = (note: Played['notes'][number]) =>
    performance.bars.findLastIndex((bar) => bar.startTick <= note.startTick)
  const asked = performance.notes.filter(
    (note) =>
      !note.silent &&
      isStruck(note) &&
      (staves ? staves.includes(staffOf(note)) : note.hand !== 'staff'),
  )
  const inBars = new Map<number, Played['notes'][number][]>()
  for (const note of asked) {
    const index = barOf(note)
    inBars.set(index, [...(inBars.get(index) ?? []), note])
  }
  const due = barsRecorded(performance.bars, take).flatMap((index, at): Due[] => {
    const bar = performance.bars[index]
    const from = take.bars[at]
    const to = take.bars[at + 1]
    if (!bar || from === undefined || to === undefined) return []
    return (inBars.get(index) ?? []).map((note) => {
      const share = (note.startTick - bar.startTick) / (bar.beats * TICKS_PER_BEAT)
      return { tick: note.startTick, midi: note.midi, at: from + share * (to - from) }
    })
  })
  return due.sort((a, b) => a.at - b.at || a.midi - b.midi)
}

function nearest(
  played: readonly TakeNote[],
  taken: ReadonlySet<TakeNote>,
  at: number,
  reach: number,
  midi?: Midi,
): TakeNote | null {
  let best: TakeNote | null = null
  for (
    let index = partitionPoint(played, (note) => note.at < at - reach);
    index < played.length;
    index++
  ) {
    const note = played[index]
    if (!note || note.at > at + reach) break
    if (taken.has(note) || (midi !== undefined && note.midi !== midi)) continue
    if (best === null || Math.abs(note.at - at) < Math.abs(best.at - at)) best = note
  }
  return best
}

function timed(
  by: number,
  tolerance: number,
  beat: number,
): Pick<NoteVerdict, 'verdict' | 'penalty'> {
  if (Math.abs(by) <= tolerance) return { verdict: 'right', penalty: 0 }
  return {
    verdict: by < 0 ? 'early' : 'late',
    penalty: Math.abs(by) <= CLOSE * beat ? PENALTY.close : PENALTY.off,
  }
}

export function feedbackOf(performance: Played, take: Take): Feedback {
  const due = dueNotes(performance, take)
  const played = take.notes.toSorted((a, b) => a.at - b.at)
  const tolerance = onBeatMs(take.tempo)
  const beat = 60_000 / take.tempo
  const reach = beat / 2
  const taken = new Set<TakeNote>()
  const verdicts = new Map<Due, NoteVerdict>()
  for (const note of due) {
    const hit = nearest(played, taken, note.at, reach, note.midi)
    if (!hit) continue
    taken.add(hit)
    const by = hit.at - note.at
    verdicts.set(note, { tick: note.tick, midi: note.midi, ...timed(by, tolerance, beat), by })
  }
  for (const note of due) {
    if (verdicts.has(note)) continue
    const hit = nearest(played, taken, note.at, reach)
    if (hit) taken.add(hit)
    verdicts.set(note, {
      tick: note.tick,
      midi: note.midi,
      verdict: hit ? 'wrong' : 'missed',
      penalty: PENALTY.wrong,
    })
  }
  const notes = due.flatMap((note) => verdicts.get(note) ?? [])
  const counted = (verdict: Verdict) => notes.filter((note) => note.verdict === verdict).length
  const counts: Record<Verdict, number> = {
    right: counted('right'),
    wrong: counted('wrong'),
    missed: counted('missed'),
    early: counted('early'),
    late: counted('late'),
  }
  return { notes, counts, percent: shareOf(notes) }
}

function shareOf(notes: readonly Pick<NoteVerdict, 'penalty'>[]): number {
  if (notes.length === 0) return 0
  const lost = notes.reduce((sum, note) => sum + note.penalty, 0) / notes.length
  const percent = Math.round(100 * (1 - lost))
  return percent >= WHOLE_FROM ? 100 : percent
}
