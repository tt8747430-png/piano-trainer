import type { AccompanimentChoice, PatternBook } from '@/entities/pattern'
import type { ChartPiece } from '@/entities/piece'
import { arrangePiece, ownChoice } from '@/features/practice'
import type { Tick } from '@/shared/lib/music'
import { playedNote, writeDraft, type Draft, type DraftNote } from './draft'
import { barsOf } from './timeline'

export const ACCOMPANY_SCOPES = ['bar', 'phrase', 'song'] as const
export type AccompanyScope = (typeof ACCOMPANY_SCOPES)[number]

export function scopeSpan(
  draft: Draft,
  index: number,
  scope: AccompanyScope,
): { readonly from: Tick; readonly to: Tick } {
  const bars = barsOf(draft)
  const here = bars[Math.min(Math.max(0, index), bars.length - 1)]
  const kept =
    scope === 'song' || !here
      ? bars
      : scope === 'phrase'
        ? bars.filter((each) => each.section === here.section)
        : [here]
  const first = kept[0]
  const last = kept[kept.length - 1]
  return {
    from: first?.start ?? 0,
    to: last ? last.start + last.bar.ticks : 0,
  }
}

export function accompany(
  draft: Draft,
  from: Tick,
  to: Tick,
  choice: AccompanimentChoice,
  book: PatternBook,
): Draft {
  const { hands: _written, ...music } = writeDraft(draft)
  const piece: ChartPiece = { id: 'draft', kind: 'song', title: '', ...music }
  const played = arrangePiece(piece, { ...ownChoice(piece), ...choice }, book)
  const inSpan = (start: Tick) => start >= from && start < to
  const hand = (id: 'rh' | 'lh', kept: readonly DraftNote[]) =>
    [
      ...kept.filter((n) => !inSpan(n.startTick)),
      ...played.notes
        .filter((n) => n.hand === id && inSpan(n.startTick))
        .map((n) => playedNote(n, to)),
    ].sort((a, b) => a.startTick - b.startTick || a.midi - b.midi)
  return {
    ...draft,
    leadSheet: false,
    hands: { rh: hand('rh', draft.hands.rh), lh: hand('lh', draft.hands.lh) },
  }
}
