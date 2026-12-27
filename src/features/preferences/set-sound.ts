import type { SettingsStore, SoundSettings } from '@/entities/settings'
import type { StaffId } from '@piano/music/notation'

export function setSound(
  store: SettingsStore,
  change: Partial<Omit<SoundSettings, 'staves'>>,
): void {
  store.setState((state) => ({ sound: { ...state.sound, ...change } }))
}

export function setStaffVolume(store: SettingsStore, staff: StaffId, percent: number): void {
  store.setState((state) => ({
    sound: { ...state.sound, staves: { ...state.sound.staves, [staff]: percent } },
  }))
}

export function setStaffPan(store: SettingsStore, staff: StaffId, pan: number): void {
  store.setState((state) => ({
    sound: { ...state.sound, pans: { ...state.sound.pans, [staff]: pan } },
  }))
}
