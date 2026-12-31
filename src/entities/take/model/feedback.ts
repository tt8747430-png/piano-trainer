import { isStruck, type Performance } from '@piano/music/arrangement'
import { TICKS_PER_BEAT, type Midi, type Tick } from '@piano/music'
import { staffOf, type StaffId } from '@piano/music/notation'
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

function dueNotes(performance: Played, take: Take, staves?: readonly StaffId[]): Due[] {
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
  taken: ReadonlySet<number>,
  at: number,
  reach: number,
  midi?: Midi,
): number | null {
  let best: number | null = null
  played.forEach((note, index) => {
    if (taken.has(index) || (midi !== undefined && note.midi !== midi)) return
    const off = Math.abs(note.at - at)
    if (off > reach) return
    if (best === null || off < Math.abs((played[best]?.at ?? 0) - at)) best = index
  })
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

interface FeedbackOptions {
  readonly tolerance?: number
  readonly rhythm?: boolean
  readonly staves?: readonly StaffId[] | undefined
}

export function feedbackOf(
  performance: Played,
  take: Take,
  { tolerance = onBeatMs(take.tempo), rhythm = false, staves }: FeedbackOptions = {},
): Feedback {
  const due = dueNotes(performance, take, staves)
  const beat = 60_000 / take.tempo
  const reach = beat / 2
  const taken = new Set<number>()
  const verdicts = new Map<Due, NoteVerdict>()
  if (rhythm) {
    const onsets = [...new Set(due.map((note) => note.at))]
    for (const at of onsets) {
      const hit = nearest(take.notes, taken, at, reach)
      if (hit !== null) taken.add(hit)
      const by = hit === null ? undefined : (take.notes[hit]?.at ?? at) - at
      for (const note of due.filter((each) => each.at === at))
        verdicts.set(note, {
          tick: note.tick,
          midi: note.midi,
          ...(by === undefined
            ? { verdict: 'missed', penalty: PENALTY.wrong }
            : { ...timed(by, tolerance, beat), by }),
        })
    }
  } else {
    for (const note of due) {
      const hit = nearest(take.notes, taken, note.at, reach, note.midi)
      if (hit === null) continue
      taken.add(hit)
      const by = (take.notes[hit]?.at ?? note.at) - note.at
      verdicts.set(note, { tick: note.tick, midi: note.midi, ...timed(by, tolerance, beat), by })
    }
    for (const note of due) {
      if (verdicts.has(note)) continue
      const hit = nearest(take.notes, taken, note.at, reach)
      if (hit !== null) taken.add(hit)
      verdicts.set(note, {
        tick: note.tick,
        midi: note.midi,
        verdict: hit === null ? 'missed' : 'wrong',
        penalty: PENALTY.wrong,
      })
    }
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
