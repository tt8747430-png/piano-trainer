import { barsOf, isHandLayer, layerStaff, meterAt, type Draft } from '@/entities/piece'
import { barTicks, chordsOutOfReach } from '@piano/music'
import { reachOf, staffPlace } from '@piano/music/notation'
import { draftPickup } from './bars'
import { instrumentNamed, noteRanges } from './instrument-ranges'
import { perDraft } from './per-draft'
import { staffNotes, type ProofIssue } from './proof-issue'
import { repeatIssues } from './proof-repeats'
import { signIssues } from './proof-signs'

function barIssues(draft: Draft): ProofIssue[] {
  const bars = barsOf(draft)
  let free = draft.timeHidden === true
  const offs = bars.map(({ start, bar }) => {
    if (bar.meterChange) free = bar.meterChange.hidden !== undefined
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
    const parts = hand
      ? [notes]
      : ([1, 2, 3, 4] as const).map((voice) => notes.filter((note) => (note.voice ?? 1) === voice))
    return parts.flatMap(chordsOutOfReach).map(({ at, why }) => ({
      kind: why === 'many' ? ('tooMany' as const) : ('tooWide' as const),
      at,
      layer,
    }))
  })
}

export const proofId = ({ kind, at, layer }: ProofIssue): string => `${kind}:${layer ?? ''}:${at}`

export const proofread = perDraft((draft): readonly ProofIssue[] => {
  const seen = new Set<string>()
  return [
    ...barIssues(draft),
    ...rangeIssues(draft),
    ...reachIssues(draft),
    ...repeatIssues(draft),
    ...signIssues(draft),
  ]
    .filter((issue) => {
      const id = proofId(issue)
      if (seen.has(id)) return false
      seen.add(id)
      return true
    })
    .sort((a, b) => a.at - b.at)
})
