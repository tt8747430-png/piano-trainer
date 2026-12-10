import type { HandId } from '@/entities/piece'
import type { Tick } from '@/shared/lib/music'
import type { BarRange } from './bars'
import { isHandLayer, type Draft, type DraftNote } from './draft'
import { chosenBars } from './form-edits'
import type { EditorState } from './state'
import { barsOf } from './timeline'

export type OssiaEdit = 'add' | 'swap' | 'remove'

function span(draft: Draft, { from, to }: BarRange): { start: Tick; end: Tick } | null {
  const bars = barsOf(draft).slice(from, to + 1)
  const first = bars[0]
  const last = bars.at(-1)
  return first && last ? { start: first.start, end: last.start + last.bar.ticks } : null
}

const copied = ({ lyrics: _lyrics, ...n }: DraftNote, end: Tick): DraftNote => ({
  ...n,
  durationTicks: Math.min(n.durationTicks, end - n.startTick),
})

const byTime = (a: DraftNote, b: DraftNote) => a.startTick - b.startTick || a.midi - b.midi

export function withOssia(draft: Draft, hand: HandId, notes: readonly DraftNote[]): Draft {
  const { [hand]: _was, ...other } = draft.ossia ?? {}
  const ossia = notes.length > 0 ? { ...other, [hand]: [...notes].sort(byTime) } : other
  const { ossia: _old, ...rest } = draft
  return Object.keys(ossia).length > 0 ? { ...rest, ossia } : rest
}

export function editOssia(draft: Draft, hand: HandId, range: BarRange, edit: OssiaEdit): Draft {
  const bounds = span(draft, range)
  if (bounds === null) return draft
  const within = (n: DraftNote) => n.startTick >= bounds.start && n.startTick < bounds.end
  const copy = (n: DraftNote) => copied(n, bounds.end)
  const played = draft.hands[hand]
  const over = draft.ossia?.[hand] ?? []
  const keptOver = over.filter((n) => !within(n))
  const overIn = over.filter(within)
  const playedIn = played.filter(within)
  if (edit === 'add')
    return playedIn.length === 0
      ? draft
      : withOssia(draft, hand, [...keptOver, ...playedIn.map(copy)])
  if (overIn.length === 0) return draft
  if (edit === 'remove') return withOssia(draft, hand, keptOver)
  const swapped = withOssia(draft, hand, [
    ...keptOver,
    ...playedIn.map(({ lyrics: _lyrics, ...n }) => n),
  ])
  return {
    ...swapped,
    hands: {
      ...swapped.hands,
      [hand]: [...played.filter((n) => !within(n)), ...overIn].sort(byTime),
    },
  }
}

export const canEditOssia = (state: EditorState, edit: OssiaEdit): boolean =>
  isHandLayer(state.layer) &&
  editOssia(state.draft, state.layer, chosenBars(state), edit) !== state.draft
