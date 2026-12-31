import { TICKS_PER_BEAT } from '@piano/music'
import type { Cue, SingleStaff } from '@piano/music/notation'
import { barsOf, type Draft } from '@/entities/piece'
import { notesOf } from './notes'

const CUE_BARS = 2

export interface CueSearch {
  readonly staff: SingleStaff
  readonly others: readonly SingleStaff[]
  readonly cues: readonly Cue[]
  readonly seconds: number
  readonly fromRehearsal: boolean
}

export interface SuggestedCue extends Pick<Cue, 'first' | 'last'> {
  readonly seconds: number
  readonly from: readonly SingleStaff[]
}

function barSeconds(draft: Draft): number[] {
  let { tempo } = draft
  return barsOf(draft).map(({ bar }) => {
    let seconds = 0
    let reached = 0
    const play = (to: number) => {
      seconds += ((to - reached) / TICKS_PER_BEAT) * (60 / tempo)
      reached = to
    }
    for (const change of bar.tempoChanges ?? []) {
      play(change.at ?? 0)
      tempo = change.tempo
    }
    play(bar.ticks)
    return seconds
  })
}

function notesInBars(draft: Draft, staff: SingleStaff): number[] {
  const notes = notesOf(draft, staff)
  return barsOf(draft).map(
    ({ start, bar }) =>
      notes.filter((n) => n.startTick < start + bar.ticks && n.startTick + n.durationTicks > start)
        .length,
  )
}

export function suggestedCues(
  draft: Draft,
  { staff, others, cues, seconds, fromRehearsal }: CueSearch,
): SuggestedCue[] {
  const bars = barsOf(draft)
  const own = notesInBars(draft, staff)
  const lengths = barSeconds(draft)
  const heard = others.map((from) => ({ from, notes: notesInBars(draft, from) }))
  const found: SuggestedCue[] = []
  let waited = 0
  let waitedBars = 0
  bars.forEach(({ bar }, index) => {
    if ((own[index] ?? 0) > 0) {
      const first = index - Math.min(CUE_BARS, waitedBars)
      const last = index - 1
      const from = heard
        .map((each) => ({
          from: each.from,
          count: each.notes.slice(first, index).reduce((sum, count) => sum + count, 0),
        }))
        .filter(({ count }) => count > 0)
        .toSorted((a, b) => b.count - a.count)
      if (waitedBars > 0 && waited >= seconds && from.length > 0)
        found.push({
          first,
          last,
          seconds: Math.round(waited),
          from: from.map((each) => each.from),
        })
      waited = 0
      waitedBars = 0
      return
    }
    const cued = cues.some((cue) => cue.first <= index && cue.last >= index)
    if (cued || (fromRehearsal && bar.rehearsalMark)) {
      waited = 0
      waitedBars = 0
    }
    if (cued) return
    waited += lengths[index] ?? 0
    waitedBars += 1
  })
  return found
}
