import { useTranslation } from 'react-i18next'
import type { SheetField } from '@/widgets/score-view'
import { useEditorState, useScoreEditorContext } from './editor-context'
import { fieldClosedBy } from './fields'

export function useFieldReason(kind: SheetField['kind']): string | undefined {
  const { t } = useTranslation('editor')
  const { view } = useScoreEditorContext()
  const why = useEditorState((state) => fieldClosedBy(kind, state, view))
  return why === null ? undefined : t(`reason.${why}`)
}
