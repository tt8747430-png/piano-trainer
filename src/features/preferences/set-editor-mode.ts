import type { EditorStartMode, SettingsStore } from '@/entities/settings'

export function setEditorMode(store: SettingsStore, mode: EditorStartMode): void {
  store.setState({ editorMode: mode })
}
