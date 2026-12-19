import { EyeOff, KeyRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import {
  answerState,
  chordToLook,
  isMarkIn,
  markFlaggable,
  type EditorState,
  type MarkSet,
  type MarkSetState,
} from '@/features/edit-score'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { PaletteKey } from './palette-keys'

function hiddenState(state: EditorState): MarkSetState {
  if (state.mark !== null)
    return {
      can: markFlaggable(state.mark),
      on: isMarkIn(state.draft, state.mark, 'hidden'),
    }
  const chord = state.layer === 'chords' ? chordToLook(state) : undefined
  return { can: chord !== undefined, on: chord?.look === 'hidden' }
}

const SETS = {
  hidden: { tool: 'hide', of: hiddenState, Icon: EyeOff, label: 'hide', reason: 'reason.noHide' },
  answers: {
    tool: 'answer',
    of: answerState,
    Icon: KeyRound,
    label: 'answer.key',
    reason: 'reason.noAnswer',
  },
} as const

export function MarkSetKey({ set }: { set: MarkSet }) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const { tool, of, Icon, label, reason } = SETS[set]
  const { can, on } = useEditorState(useShallow(of))
  return (
    <PaletteKey
      label={t(label)}
      tool={tool}
      pressed={on}
      disabled={!can}
      reason={t(reason)}
      onClick={() => actions.dispatch({ type: tool })}
    >
      <Icon aria-hidden className="size-6" />
    </PaletteKey>
  )
}
