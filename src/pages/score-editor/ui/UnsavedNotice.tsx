import { useTranslation } from 'react-i18next'
import { Notice } from '@piano/ui'
import { useEditorActions, useScoreEditorContext } from '@/features/edit-score'

export function UnsavedNotice() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const { meta } = useScoreEditorContext()
  return meta.unsaved ? <Notice line={t('unsaved')} onClose={actions.dismissUnsaved} /> : null
}
