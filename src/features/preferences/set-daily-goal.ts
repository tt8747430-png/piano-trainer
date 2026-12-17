import type { DailyGoal, SettingsStore } from '@/entities/settings'

export function setDailyGoal(store: SettingsStore, dailyGoal: DailyGoal): void {
  store.setState({ dailyGoal })
}
