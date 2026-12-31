import { selectChosenKeys, selectEditorLetters, useSettings } from '@/entities/settings'
import { useCapWords, useShortcutsPlatform } from '@piano/ui/lib'
import { commandCaps } from './command-keys'
import type { CommandId, EditorKeys } from './commands'

export function useEditorKeys(): EditorKeys {
  const letters = useSettings(selectEditorLetters)
  const chosen = useSettings(selectChosenKeys)
  const mac = useShortcutsPlatform()
  return { letters, mac, chosen }
}

export function useCommandCaps(): (id: CommandId) => readonly string[] {
  const keys = useEditorKeys()
  const word = useCapWords()
  return (id) => commandCaps(id, keys).map(word)
}
