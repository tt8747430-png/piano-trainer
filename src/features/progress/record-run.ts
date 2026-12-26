import {
  withPlayedRun,
  withRun,
  type PlayedResult,
  type ProgressStore,
  type RunKey,
  type FinishedRun,
} from '@/entities/progress'

export function recordRun(store: ProgressStore, key: RunKey, run: FinishedRun, at: Date): void {
  store.setState((state) => withRun(state, key, run, at))
}

export function recordPlayedRun(
  store: ProgressStore,
  key: RunKey,
  run: PlayedResult,
  at: Date,
): void {
  store.setState((state) => withPlayedRun(state, key, run, at))
}
