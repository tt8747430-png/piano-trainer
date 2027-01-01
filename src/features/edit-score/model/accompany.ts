import type { PlacedNote } from '@piano/music/arrangement'
import type { AccompanimentChoice, Patterns } from '@/entities/pattern'
import {
  type ChartPiece,
  arrangePiece,
  ownChoice,
  byTime,
  playedNote,
  type Draft,
  barsOf,
} from '@/entities/piece'
import type { Tick } from '@piano/music'
import { withoutHands } from './chart-music'
import { cutNote } from './cut-note'
import { barsSpan } from './timeline'

export const ACCOMPANY_SCOPES = ['bar', 'phrase', 'song'] as const
export type AccompanyScope = (typeof ACCOMPANY_SCOPES)[number]

export function scopeSpan(
  draft: Draft,
  index: number,
  scope: AccompanyScope,
): { readonly from: Tick; readonly to: Tick } {
  const bars = barsOf(draft)
  const here = bars[Math.min(Math.max(0, index), bars.length - 1)]
  const range =
    scope === 'song' || !here
      ? { from: 0, to: bars.length - 1 }
      : scope === 'phrase'
        ? {
            from: bars.findIndex((each) => each.section === here.section),
            to: bars.findLastIndex((each) => each.section === here.section),
          }
        : { from: here.index, to: here.index }
  return barsSpan(draft, range) ?? { from: 0, to: 0 }
}

export function accompany(
  draft: Draft,
  from: Tick,
  to: Tick,
  choice: AccompanimentChoice,
  patterns: Patterns,
): Draft {
  const piece: ChartPiece = { id: 'draft', kind: 'song', title: '', ...withoutHands(draft) }
  const played = arrangePiece(piece, { ...ownChoice(piece), ...choice }, patterns)
  const inSpan = (start: Tick) => start >= from && start < to
  const hand = (id: 'rh' | 'lh', kept: readonly PlacedNote[]) =>
    [
      ...kept
        .filter((n) => !inSpan(n.startTick))
        .flatMap((n) => (n.startTick < from ? cutNote(n, from).slice(0, 1) : [n])),
      ...played.notes
        .filter((n) => n.hand === id && inSpan(n.startTick))
        .map((n) => playedNote(n, to)),
    ].sort(byTime)
  return {
    ...draft,
    leadSheet: false,
    hands: { rh: hand('rh', draft.hands.rh), lh: hand('lh', draft.hands.lh) },
  }
}
