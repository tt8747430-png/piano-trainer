import { PALETTE_RECENT_MAX, type SettingsStore } from '@/entities/settings'

export function notePaletteToolUsed(store: SettingsStore, tool: string): void {
  const { paletteRecent } = store.getState()
  if (paletteRecent[0] === tool) return
  store.setState({
    paletteRecent: [tool, ...paletteRecent.filter((id) => id !== tool)].slice(
      0,
      PALETTE_RECENT_MAX,
    ),
  })
}
