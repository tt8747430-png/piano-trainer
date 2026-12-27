import { selectEditorLetters, useSettings } from '@/entities/settings'
import { useShortcutsPlatform } from '@piano/ui/lib'
import type { EditorKeys } from './commands'

export function useEditorKeys(): EditorKeys {
  const letters = useSettings(selectEditorLetters)
  const mac = useShortcutsPlatform()
  return { letters, mac }
}
