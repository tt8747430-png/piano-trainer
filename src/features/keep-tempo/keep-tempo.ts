import { withTempo, type ProgressStore } from '@/entities/progress'

export function keepTempo(store: ProgressStore, key: string, tempo: number): void {
  if (store.getState().tempos[key] === tempo) return
  store.setState((state) => withTempo(state, key, tempo))
}
