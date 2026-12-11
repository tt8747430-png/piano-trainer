import type { SettingsStore } from '@/entities/settings'

export function notePracticeOpened(store: SettingsStore, page: string): void {
  const { practiceRecent } = store.getState()
  store.setState({
    practiceRecent: [page, ...practiceRecent.filter((id) => id !== page)].slice(0, 8),
  })
}
