import { useTranslation } from 'react-i18next'
import {
  categoryWait,
  chosenNotes,
  useEditorState,
  type PaletteCategory,
} from '@/features/edit-score'

export function useCategoryWait(category: PaletteCategory): string | null {
  const { t } = useTranslation('editor')
  const waits = useEditorState((state) =>
    categoryWait(category, state.layer, chosenNotes(state).length > 0),
  )
  return waits ? t(`reason.${waits}`) : null
}
