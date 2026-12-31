import { MIDDLE_C, type Midi } from '@piano/music'
import { isHandLayer, type NoteLayer } from '@/entities/piece'
import { noteRows, stavesBetween } from './chord-note'
import type { EditorState } from './state'

export function caretStaves(state: EditorState): readonly NoteLayer[] {
  const { draft, layer, caretReach, caretShown, selection, mark } = state
  if (layer === 'chords') return []
  return caretReach !== null && caretShown && selection === null && mark === null
    ? stavesBetween(draft, layer, caretReach, state.caret)
    : [layer]
}

export function caretReached(state: EditorState, direction: -1 | 1): EditorState {
  const { draft, layer } = state
  if (layer === 'chords' || !state.caretShown || state.selection) return state
  const rows = noteRows(draft, state.caret)
  const next = rows[rows.indexOf(state.caretReach ?? layer) - direction]
  return next === undefined ? state : { ...state, caretReach: next === layer ? null : next }
}

export const splitsHands = (staves: readonly NoteLayer[]): boolean =>
  staves.includes('rh') && staves.includes('lh')

interface Share {
  readonly layer: NoteLayer
  readonly keys: readonly Midi[]
}

export function sharedOut(keys: readonly Midi[], staves: readonly NoteLayer[]): readonly Share[] {
  const hands = splitsHands(staves)
  const parts = hands ? staves.filter((layer) => layer !== 'lh') : staves
  const high = keys.toSorted((a, b) => b - a)
  return parts.flatMap((layer, i): Share[] => {
    const from = Math.floor((i * high.length) / parts.length)
    const to = Math.max(from + 1, Math.floor(((i + 1) * high.length) / parts.length))
    const own = high.slice(from, to)
    if (!hands || !isHandLayer(layer)) return [{ layer, keys: own }]
    return [
      { layer: 'rh' as const, keys: own.filter((key) => key >= MIDDLE_C) },
      { layer: 'lh' as const, keys: own.filter((key) => key < MIDDLE_C) },
    ].filter((share) => share.keys.length > 0)
  })
}

export const makesOwnRoom = (
  { insertScope }: EditorState,
  layer: NoteLayer,
  before: readonly NoteLayer[],
): boolean =>
  insertScope === 'voice' ||
  before.length === 0 ||
  (insertScope === 'player' && !(isHandLayer(layer) && before.some(isHandLayer)))
