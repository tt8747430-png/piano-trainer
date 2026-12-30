import { withDay } from './days'
import type { FirstId, ProgressState } from './types'

export const SILENCE_COUNTED_S = 30

const DAY_S = 86_400

export function withPracticeTime(
  state: ProgressState,
  seconds: number,
  day: string,
): ProgressState {
  const added = Math.floor(seconds)
  if (added <= 0) return state
  const total = Math.min(DAY_S, (state.seconds[day] ?? 0) + added)
  return withDay({ ...state, seconds: { ...state.seconds, [day]: total } }, day)
}

export const practiceSeconds = (state: ProgressState): number =>
  Object.values(state.seconds).reduce<number>((sum, each) => sum + (each ?? 0), 0)

export const withKeyPractised = (state: ProgressState, key: string, day: string): ProgressState =>
  state.keys[key] ? state : { ...state, keys: { ...state.keys, [key]: day } }

export const withBestTake = (state: ProgressState, percent: number): ProgressState =>
  percent > state.bestTake ? { ...state, bestTake: Math.min(100, Math.round(percent)) } : state

export const withFirst = (state: ProgressState, first: FirstId, day: string): ProgressState =>
  state.firsts[first] ? state : { ...state, firsts: { ...state.firsts, [first]: day } }
