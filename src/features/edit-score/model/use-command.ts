import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { commandCaps } from './command-keys'
import {
  commandOf,
  commandState,
  type CommandId,
  type CommandState,
  type CommandVia,
  type PageState,
} from './commands'
import { type EditorState } from './state'
import { commandDescription, commandLabel, sayText } from './command-shortcuts'
import { useEditorState, useScoreEditorContext } from './editor-context'
import { useEditorKeys } from './use-editor-keys'

export interface CommandView {
  readonly label: string
  readonly description: string | undefined
  readonly caps: readonly string[]
  readonly state: CommandState
  readonly reason: string | undefined
  readonly run: (via?: CommandVia) => void
}

function usePageState(): PageState {
  const { takes, view } = useScoreEditorContext()
  return {
    recording: takes.stage !== 'idle',
    lasso: view.lasso,
    fields: { chordSymbols: view.chordSymbols, lyrics: view.lyrics, fingers: view.fingers },
  }
}

function useViewOf(): (id: CommandId, state: CommandState) => CommandView {
  const { t } = useTranslation(['editor', 'music'])
  const { actions } = useScoreEditorContext()
  const keys = useEditorKeys()
  return (id, state) => ({
    label: commandLabel(t, commandOf(id)),
    description: commandDescription(t, commandOf(id)),
    caps: commandCaps(id, keys),
    state,
    reason: state.reason === undefined ? undefined : sayText(t, state.reason),
    run: (via) => {
      actions.run(id, via)
    },
  })
}

export function useCommandView(): (id: CommandId, editor: EditorState) => CommandView {
  const page = usePageState()
  const viewOf = useViewOf()
  return (id, editor) => viewOf(id, commandState(id, editor, page))
}

export function useCommand(id: CommandId): CommandView {
  const page = usePageState()
  const state = useEditorState(useShallow((editor) => commandState(id, editor, page)))
  return useViewOf()(id, state)
}

export function useCommandLabel(): (id: CommandId) => string {
  const { t } = useTranslation(['editor', 'music'])
  return (id) => commandLabel(t, commandOf(id))
}
