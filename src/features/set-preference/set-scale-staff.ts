import type { ScaleStaffSettings, SettingsStore } from '@/entities/settings'

export function setScaleStaff(store: SettingsStore, change: Partial<ScaleStaffSettings>): void {
  store.setState((state) => ({ scaleStaff: { ...state.scaleStaff, ...change } }))
}
