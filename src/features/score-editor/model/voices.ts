import type { HandId } from '@/entities/piece'
import { isHandLayer, type Draft, type DraftNote } from './draft'
import type { BarRange } from './bars'
import { chosenBars } from './form-edits'
import type { EditorAction, EditorState } from './state'
import { barsOf } from './timeline'

export type Voice = 1 | 2

const IN_A_VOICE: ReadonlySet<EditorAction['type']> = new Set([
  'key',
  'rest',
  'delete',
  'repeat',
  'swap',
  'step',
  'shift',
  'respell',
  'courtesy',
  'cross',
  'accidental',
  'grace',
  'fingers',
  'mark',
  'line',
  'syllable',
  'verseText',
  'tie',
  'interval',
])

const inVoice = (voice: Voice) => (n: DraftNote) => (n.voice ?? 1) === voice

function writtenIn(n: DraftNote, voice: Voice): DraftNote {
  if (voice === 2) return n.voice === 2 ? n : { ...n, voice: 2 }
  if (n.voice === undefined) return n
  const { voice: _second, ...first } = n
  return first
}

const withHand = (draft: Draft, hand: HandId, notes: readonly DraftNote[]): Draft => ({
  ...draft,
  hands: { ...draft.hands, [hand]: notes },
})

const byTime = (a: DraftNote, b: DraftNote) => a.startTick - b.startTick || a.midi - b.midi

export function editedInVoice(
  state: EditorState,
  action: EditorAction,
  edit: (state: EditorState, action: EditorAction) => EditorState,
): EditorState {
  const { draft, layer, voice } = state
  if (!isHandLayer(layer) || !IN_A_VOICE.has(action.type)) return edit(state, action)
  const notes = draft.hands[layer]
  const other = notes.filter((n) => !inVoice(voice)(n))
  if (voice === 1 && other.length === 0) return edit(state, action)
  const alone = withHand(draft, layer, notes.filter(inVoice(voice)))
  const next = edit({ ...state, draft: alone }, action)
  if (next.draft === alone) return { ...next, draft }
  const written = next.draft.hands[layer].map((n) => writtenIn(n, voice))
  const merged = withHand(next.draft, layer, [...written, ...other].sort(byTime))
  const pushed = next.past.length > state.past.length ? next.past.at(-1) : undefined
  const past = pushed ? [...next.past.slice(0, -1), { ...pushed, draft }] : next.past
  return { ...next, draft: merged, past }
}

const inBars = (draft: Draft, { from, to }: BarRange) => {
  const bars = barsOf(draft).slice(from, to + 1)
  const first = bars[0]
  const last = bars.at(-1)
  return (n: DraftNote) =>
    first !== undefined &&
    last !== undefined &&
    n.startTick >= first.start &&
    n.startTick < last.start + last.bar.ticks
}

export function exchangeVoices(draft: Draft, hand: HandId, range: BarRange): Draft {
  const inside = inBars(draft, range)
  const notes = draft.hands[hand]
  if (!notes.some((n) => inside(n) && n.voice === 2)) return draft
  return withHand(
    draft,
    hand,
    notes.map((n) => (inside(n) ? writtenIn(n, n.voice === 2 ? 1 : 2) : n)).sort(byTime),
  )
}

export function swapHands(draft: Draft, range: BarRange): Draft {
  const inside = inBars(draft, range)
  const moved = (hand: HandId) => draft.hands[hand].filter(inside)
  const kept = (hand: HandId) => draft.hands[hand].filter((n) => !inside(n))
  if (moved('rh').length === 0 && moved('lh').length === 0) return draft
  const upper = withHand(draft, 'rh', [...kept('rh'), ...moved('lh')].sort(byTime))
  return withHand(upper, 'lh', [...kept('lh'), ...moved('rh')].sort(byTime))
}

export const canSwapHands = (state: EditorState): boolean =>
  isHandLayer(state.layer) &&
  [...state.draft.hands.rh, ...state.draft.hands.lh].some(inBars(state.draft, chosenBars(state)))

export const canExchangeVoices = (state: EditorState): boolean =>
  isHandLayer(state.layer) &&
  state.draft.hands[state.layer].some(
    (n) => n.voice === 2 && inBars(state.draft, chosenBars(state))(n),
  )
