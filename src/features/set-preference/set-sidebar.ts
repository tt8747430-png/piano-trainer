import type { SettingsStore, Sidebar } from '@/entities/settings'

export function setSidebar(store: SettingsStore, sidebar: Sidebar): void {
  store.setState({ sidebar })
}
