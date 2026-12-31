import { meterAt } from '@/entities/piece'
import { beatUnit, tempoMark, type TempoChange, type TempoUnit, type Tick } from '@piano/music'
import { midBarlineAt, midBarlineRefused, tempoChangeAt } from './bar-changes'
import { chosenTick } from './chosen'
import { type EditorState } from './state'

export const tempoMarkedAt = (state: EditorState, at?: Tick): TempoChange | undefined =>
  tempoChangeAt(state.draft, at ?? chosenTick(state))

export const midBarlineHere = (state: EditorState) =>
  midBarlineAt(state.draft, chosenTick(state))?.barline

export const midBarlineRefusal = (state: EditorState) =>
  midBarlineRefused(state.draft, chosenTick(state))

export function tempoHere(state: EditorState, at?: Tick): { mark: number; unit: TempoUnit } {
  const { draft } = state
  const tick = at ?? chosenTick(state)
  if (tick <= 0) {
    const unit = draft.tempoUnit ?? beatUnit(draft.meter)
    return { mark: Math.round(tempoMark(draft.tempo, unit, draft.meter)), unit }
  }
  const change = tempoChangeAt(draft, tick)
  return {
    mark: change?.tempo ?? Math.round(draft.tempo),
    unit: change?.unit ?? beatUnit(meterAt(draft, tick)),
  }
}
