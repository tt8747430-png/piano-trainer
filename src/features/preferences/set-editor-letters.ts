import type { EditorLetters, SettingsStore } from '@/entities/settings'

export function setEditorLetters(store: SettingsStore, letters: EditorLetters): void {
  store.setState({ editorLetters: letters })
}
