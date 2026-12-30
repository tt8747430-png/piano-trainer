import {
  barsOf,
  isHandLayer,
  layerStaff,
  meterAt,
  type Draft,
  type DraftNote,
  type NoteLayer,
} from '@/entities/piece'
import { barTicks, handsReach, type Tick } from '@piano/music'
import { reachOf, singleStaff, staffPlace } from '@piano/music/notation'
import { draftPickup } from './bars'
import { instrumentNamed, noteRanges } from './instrument-ranges'

export type ProofKind = 'barLong' | 'barShort' | 'tooHigh' | 'tooLow' | 'tooWide' | 'tooMany'

export interface ProofIssue {
  readonly kind: ProofKind
  readonly at: Tick
  readonly layer: NoteLayer | null
  readonly by?: Tick
}

function barIssues(draft: Draft): ProofIssue[] {
  const bars = barsOf(draft)
  let free = draft.timeHidden === true
  const offs = bars.map(({ start, bar }) => {
    if (bar.meterChange) free = bar.meterChange.hidden === true
    return free ? 0 : bar.ticks - barTicks(meterAt(draft, start))
  })
  const pickup = draftPickup(draft)
  const joined = (index: number) => {
    const first = bars[index]
    const second = bars[index + 1]
    return (
      first !== undefined &&
      second !== undefined &&
      first.bar.ticks + second.bar.ticks === barTicks(meterAt(draft, first.start))
    )
  }
  return bars.flatMap(({ start }, index) => {
    const by = offs[index] ?? 0
    const upbeat = pickup && index === 0
    const answersUpbeat = pickup && index === bars.length - 1 && by < 0
    if (by === 0 || upbeat || answersUpbeat || joined(index) || joined(index - 1)) return []
    return [
      { kind: by > 0 ? ('barLong' as const) : ('barShort' as const), at: start, layer: null, by },
    ]
  })
}

function staffNotes(draft: Draft): (readonly [NoteLayer, readonly DraftNote[]])[] {
  return [
    ...(draft.leadSheet ? [] : [['rh', draft.hands.rh] as const, ['lh', draft.hands.lh] as const]),
    ...draft.staves.map((staff, place) => [singleStaff(place), staff.notes] as const),
  ]
}

function rangeIssues(draft: Draft): ProofIssue[] {
  const ranges = noteRanges(draft)
  return staffNotes(draft).flatMap(([layer, notes]) => {
    const range = ranges[layerStaff(layer)]
    if (!range) return []
    return notes.flatMap(({ midi, startTick }) =>
      reachOf(midi, range) === 'beyond'
        ? [
            {
              kind: midi > range.professional[1] ? 'tooHigh' : 'tooLow',
              at: startTick,
              layer,
            } as const,
          ]
        : [],
    )
  })
}

function reachIssues(draft: Draft): ProofIssue[] {
  return staffNotes(draft).flatMap(([layer, notes]) => {
    const hand = isHandLayer(layer)
    if (!hand && instrumentNamed(draft.staves[staffPlace(layer)]?.name)) return []
    const chords = new Map<string, DraftNote[]>()
    for (const note of notes) {
      if (note.cross || note.marks?.arpeggio) continue
      const struck = `${note.startTick} ${hand ? '' : (note.voice ?? 1)}`
      chords.set(struck, [...(chords.get(struck) ?? []), note])
    }
    return [...chords.values()].flatMap((chord) => {
      const reach = handsReach({ lh: [], rh: [...new Set(chord.map(({ midi }) => midi))] })
      const at = chord[0]?.startTick
      if (reach.fits || at === undefined) return []
      return [{ kind: reach.why === 'many' ? 'tooMany' : 'tooWide', at, layer } as const]
    })
  })
}

export function proofread(draft: Draft): ProofIssue[] {
  const seen = new Set<string>()
  return [...barIssues(draft), ...rangeIssues(draft), ...reachIssues(draft)]
    .filter((issue) => {
      const id = proofId(issue)
      if (seen.has(id)) return false
      seen.add(id)
      return true
    })
    .sort((a, b) => a.at - b.at)
}

export const proofId = ({ kind, at, layer }: ProofIssue): string => `${kind}:${layer ?? ''}:${at}`
