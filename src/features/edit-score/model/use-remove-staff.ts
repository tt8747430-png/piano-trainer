import { useTranslation } from 'react-i18next'
import { useScoreEditorContext } from './editor-context'
import { useUndoableEdit } from './use-undoable-edit'

export type StaffRemoval =
  { readonly place: number; readonly name: string } | { readonly piano: string }

export function useRemoveStaff(): (target: StaffRemoval) => void {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const undoable = useUndoableEdit()
  return (target) => {
    if ('piano' in target)
      undoable(
        () => actions.dispatch({ type: 'piano', hidden: true }),
        t('instruments.pianoHidden'),
      )
    else
      undoable(
        () => actions.dispatch({ type: 'removeStaff', place: target.place }),
        t('instruments.deleted', { staff: target.name }),
      )
  }
}
