import { selectEditorLetters, useSettings } from '@/entities/settings'
import { useShortcutsPlatform } from '@/shared/lib/shortcuts'
import type { EditorKeys } from './shortcuts'

export function useEditorKeys(): EditorKeys {
  const letters = useSettings(selectEditorLetters)
  const mac = useShortcutsPlatform()
  return { letters, mac }
}
