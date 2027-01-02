import type { PlacedNote } from '@piano/music/arrangement'
import { type HandId, byTime, isHandLayer, type Draft } from '@/entities/piece'
import type { Tick } from '@piano/music'
import type { BarRange } from './bars'
import { chosenBars } from './form-edits'
import type { EditorState } from './state'
import { barsSpan } from './timeline'

export type OssiaEdit = 'add' | 'swap' | 'remove'

const copied = ({ lyrics: _lyrics, ...n }: PlacedNote, end: Tick): PlacedNote => ({
  ...n,
  durationTicks: Math.min(n.durationTicks, end - n.startTick),
})

export function withOssia(draft: Draft, hand: HandId, notes: readonly PlacedNote[]): Draft {
  const { [hand]: _was, ...other } = draft.ossia ?? {}
  const ossia = notes.length > 0 ? { ...other, [hand]: [...notes].sort(byTime) } : other
  const { ossia: _old, ...rest } = draft
  return Object.keys(ossia).length > 0 ? { ...rest, ossia } : rest
}

export function editOssia(draft: Draft, hand: HandId, range: BarRange, edit: OssiaEdit): Draft {
  const bounds = barsSpan(draft, range)
  if (bounds === null) return draft
  const within = (n: PlacedNote) => n.startTick >= bounds.from && n.startTick < bounds.to
  const copy = (n: PlacedNote) => copied(n, bounds.to)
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
  if (edit === 'remove')
    return {
      ...withOssia(draft, hand, keptOver),
      spans: draft.spans.filter(
        (span) =>
          !span.ossia || span.layer !== hand || span.from < bounds.from || span.from >= bounds.to,
      ),
    }
  const swapped = withOssia(draft, hand, [
    ...keptOver,
    ...playedIn.map(({ lyrics: _lyrics, ...n }) => n),
  ])
  const sung = new Map(
    playedIn.flatMap((n) => (n.lyrics ? [[n.startTick, n.lyrics] as const] : [])),
  )
  const worded = overIn.map((n) => {
    const lyrics = sung.get(n.startTick)
    sung.delete(n.startTick)
    return lyrics ? { ...n, lyrics } : n
  })
  return {
    ...swapped,
    hands: {
      ...swapped.hands,
      [hand]: [...played.filter((n) => !within(n)), ...worded].sort(byTime),
    },
  }
}

export const canEditOssia = (state: EditorState, edit: OssiaEdit): boolean =>
  isHandLayer(state.layer) &&
  editOssia(state.draft, state.layer, chosenBars(state), edit) !== state.draft
