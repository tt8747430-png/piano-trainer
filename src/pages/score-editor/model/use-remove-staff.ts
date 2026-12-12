import { useTranslation } from 'react-i18next'
import { sayUndo } from '@/shared/ui'
import { useScoreEditorContext } from './editor-context'

export type StaffRemoval =
  { readonly place: number; readonly name: string } | { readonly piano: string }

export function useRemoveStaff(): (target: StaffRemoval) => void {
  const { t } = useTranslation('editor')
  const { actions, store } = useScoreEditorContext()
  return (target) => {
    if ('piano' in target) {
      actions.dispatch({ type: 'piano', hidden: true })
      sayUndo(t('instruments.pianoHidden'), () =>
        actions.dispatch({ type: 'piano', hidden: false }),
      )
      return
    }
    const before = store.getState().draft
    actions.dispatch({ type: 'removeStaff', place: target.place })
    if (store.getState().draft === before) return
    sayUndo(t('instruments.deleted', { staff: target.name }), () => {
      const { past } = store.getState()
      const at = past.findLastIndex((snapshot) => snapshot.draft === before)
      if (at >= 0) actions.dispatch({ type: 'undoTo', steps: past.length - at })
    })
  }
}
