import { meterAt } from '@/entities/piece'
import { beatUnit, tempoMark, type TempoUnit, type Tick } from '@/shared/lib/music'
import { tempoChangeAt } from './bar-changes'
import { chosenTick } from './chosen'
import { type EditorState } from './state'

export const tempoMarkedAt = (state: EditorState, at?: Tick): number | undefined =>
  tempoChangeAt(state.draft, at ?? chosenTick(state))?.tempo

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
