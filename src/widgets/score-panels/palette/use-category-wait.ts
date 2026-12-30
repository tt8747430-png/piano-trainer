import { useTranslation } from 'react-i18next'
import {
  categoryWait,
  chosenNotes,
  marksNotesInPart,
  useEditorState,
  type PaletteCategory,
} from '@/features/edit-score'
import { useNotesChosen } from './use-notes-chosen'

export function useCategoryWait(category: PaletteCategory): string | null {
  const { t } = useTranslation('editor')
  const waits = useEditorState((state) =>
    categoryWait(category, state.layer, chosenNotes(state).length > 0),
  )
  return waits ? t(`reason.${waits}`) : null
}

export function usePaletteReason(category: PaletteCategory): string | null {
  const { t } = useTranslation('editor')
  const waits = useCategoryWait(category)
  const chosen = useNotesChosen()
  return waits ?? (!chosen && marksNotesInPart(category) ? t('reason.someNeedNote') : null)
}
