import type { RecorderCountIn, SettingsStore } from '@/entities/settings'

export function setRecorderClick(store: SettingsStore, on: boolean): void {
  store.setState((state) => ({ recorder: { ...state.recorder, click: on } }))
}

export function setRecorderCountIn(store: SettingsStore, countIn: RecorderCountIn): void {
  store.setState((state) => ({ recorder: { ...state.recorder, countIn } }))
}
