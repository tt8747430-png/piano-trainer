import { EyeOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { chordToLook, hideable, isHidden } from '@/features/edit-score'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { PaletteKey } from './palette-keys'

export function HideKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const chord = useEditorState((state) =>
    state.layer === 'chords' && state.mark === null ? chordToLook(state) : undefined,
  )
  const can = useEditorState((state) => hideable(state.mark)) || chord !== undefined
  const hidden =
    useEditorState((state) => state.mark !== null && isHidden(state.draft, state.mark)) ||
    chord?.look === 'hidden'
  return (
    <PaletteKey
      label={t('hide')}
      tool="hide"
      pressed={hidden}
      disabled={!can}
      reason={t('reason.noHide')}
      onClick={() => actions.dispatch({ type: 'hide' })}
    >
      <EyeOff aria-hidden className="size-6" />
    </PaletteKey>
  )
}
