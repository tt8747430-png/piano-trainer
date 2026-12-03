import type { AccompanimentChoice, PatternBook } from '@/entities/pattern'
import type { ChartPiece } from '@/entities/piece'
import { arrangePiece, ownChoice } from '@/features/practice'
import type { Tick } from '@/shared/lib/music'
import { playedNote, writeDraft, type Draft, type DraftNote } from './draft'
import { barsOf } from './timeline'

/** Where the accompaniment is written (R74, Notation's Accompaniment): a bar, its phrase, the whole song. */
export const ACCOMPANY_SCOPES = ['bar', 'phrase', 'song'] as const
export type AccompanyScope = (typeof ACCOMPANY_SCOPES)[number]

/** The bars a scope holds around the bar at `index`: its own, its section's, every one; as ticks. */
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

/**
 * The accompaniment written into the bars from `from` to `to` (R74, ruling 213: "a pick writing it
 * into those bars"): the draft's chords arranged with the pattern, the hands' figures, the first
 * chord's inversion and the voicing chosen, as the Player arranges them, and both hands' notes in
 * those bars replaced by what it plays, each cut at the span's end. The piano's staves show, a lead
 * sheet becoming a song with its accompaniment written. Bars outside keep their notes.
 */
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
