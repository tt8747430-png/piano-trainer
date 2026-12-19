import { chosenTick } from './chosen'
import { tempoChangeAt } from './bar-changes'
import { type EditorState } from './state'
import type { Tick } from '@/shared/lib/music'

export const tempoMarkedAt = (state: EditorState, at?: Tick): number | undefined =>
  tempoChangeAt(state.draft, at ?? chosenTick(state))?.tempo

export const tempoAtCaret = (state: EditorState): number =>
  tempoMarkedAt(state) ?? state.draft.tempo
