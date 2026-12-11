import { FlipHorizontal2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { flippable } from '@/features/score-editor'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { PaletteKey } from './palette-keys'

export function FlipKey() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const can = useEditorState(flippable)
  return (
    <PaletteKey
      label={t('flip')}
      tool="flip"
      disabled={!can}
      reason={t('reason.noFlip')}
      onClick={() => actions.dispatch({ type: 'flip' })}
    >
      <FlipHorizontal2 aria-hidden className="size-6" />
    </PaletteKey>
  )
}
