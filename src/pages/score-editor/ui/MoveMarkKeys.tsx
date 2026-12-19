import { ArrowDown, ArrowUp, LocateFixed } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { markOffsetOf, nudgeable } from '@/features/edit-score'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { PaletteKey } from './palette-keys'

export function MoveMarkKeys() {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const can = useEditorState((state) => nudgeable(state.mark))
  const moved = useEditorState(
    (state) => state.mark !== null && markOffsetOf(state.draft, state.mark).y !== 0,
  )
  return (
    <>
      <PaletteKey
        label={t('moveMark.up')}
        recentName="moveUp"
        disabled={!can}
        reason={t('reason.noMove')}
        onClick={() => actions.dispatch({ type: 'nudge', by: 1 })}
      >
        <ArrowUp aria-hidden className="size-6" />
      </PaletteKey>
      <PaletteKey
        label={t('moveMark.down')}
        recentName="moveDown"
        disabled={!can}
        reason={t('reason.noMove')}
        onClick={() => actions.dispatch({ type: 'nudge', by: -1 })}
      >
        <ArrowDown aria-hidden className="size-6" />
      </PaletteKey>
      <PaletteKey
        label={t('moveMark.reset')}
        tool="resetPosition"
        disabled={!moved}
        reason={t(can ? 'reason.notMoved' : 'reason.noMove')}
        onClick={() => actions.dispatch({ type: 'resetPosition' })}
      >
        <LocateFixed aria-hidden className="size-6" />
      </PaletteKey>
    </>
  )
}
