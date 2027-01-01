import { meterAt, tempoInForce } from '@/entities/piece'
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
  const tick = Math.max(0, at ?? chosenTick(state))
  const meter = meterAt(draft, tick)
  const own = tick === 0 ? draft.tempoUnit : tempoChangeAt(draft, tick)?.unit
  const unit = own ?? beatUnit(meter)
  return { mark: tempoMark(tempoInForce(draft, tick).tempo, unit, meter), unit }
}
