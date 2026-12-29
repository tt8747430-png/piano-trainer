import type { SearchedItem } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { commandKeysSaid, sayText } from './command-shortcuts'
import { COMMAND_LIST, type CommandId, type EditorText } from './commands'
import { useScoreEditorContext } from './editor-context'
import { CHOSEN_MENU, type MenuEntry } from './score-menu'
import { useCommandView } from './use-command'
import { useEditorKeys } from './use-editor-keys'

const groupsIn = (entries: readonly MenuEntry[], sub?: EditorText): [CommandId, EditorText][] =>
  entries.flatMap((entry) => {
    if ('sub' in entry) return groupsIn(entry.entries, entry.sub)
    return 'command' in entry && sub !== undefined ? [[entry.command, sub]] : []
  })

const GROUP_OF: ReadonlyMap<CommandId, EditorText> = new Map(groupsIn(CHOSEN_MENU.flat()))

const SELECTS = /^score\/(filter|only|leave-out)-/

const groupOf = (id: CommandId): EditorText | undefined =>
  SELECTS.test(id) ? 'select.label' : GROUP_OF.get(id)

export function useCommandSearch(): () => readonly SearchedItem[] {
  const { t } = useTranslation(['editor', 'music'])
  const { store } = useScoreEditorContext()
  const viewOf = useCommandView()
  const keys = useEditorKeys()
  return () => {
    const editor = store.getState()
    const found = COMMAND_LIST.flatMap(({ id }) => {
      const { label, description, state, reason, run } = viewOf(id, editor)
      if (!state.shown || (!state.enabled && reason === undefined)) return []
      const group = groupOf(id)
      return {
        id,
        label,
        detail: group && sayText(t, group),
        alsoCalled: description,
        keys: commandKeysSaid(id, keys),
        ...(state.enabled ? {} : { reason }),
        run: () => run('pointer'),
      }
    })
    const ready = new Set(found.flatMap((item) => ('reason' in item ? [] : item.label)))
    const said = new Set<string>()
    return found.filter((item) => {
      if (said.has(item.label) || ('reason' in item && ready.has(item.label))) return false
      said.add(item.label)
      return true
    })
  }
}
