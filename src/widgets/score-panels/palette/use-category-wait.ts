import { useTranslation } from 'react-i18next'
import {
  categoryWait,
  chosenNotesAcross,
  spellNotesAcross,
  marksNotesInPart,
  useEditorState,
  type PaletteCategory,
} from '@/features/edit-score'
import { useNotesChosen } from './use-notes-chosen'

const ON_THE_NOTE_WRITTEN: ReadonlySet<PaletteCategory> = new Set(['pitch', 'articulations'])

export function useCategoryWait(category: PaletteCategory): string | null {
  const { t } = useTranslation('editor')
  const notesFor = ON_THE_NOTE_WRITTEN.has(category) ? spellNotesAcross : chosenNotesAcross
  const waits = useEditorState((state) =>
    categoryWait(category, state.layer, notesFor(state).length > 0),
  )
  return waits ? t(`reason.${waits}`) : null
}

export function usePaletteReason(category: PaletteCategory): string | null {
  const { t } = useTranslation('editor')
  const waits = useCategoryWait(category)
  const chosen = useNotesChosen()
  return waits ?? (!chosen && marksNotesInPart(category) ? t('reason.someNeedNote') : null)
}
