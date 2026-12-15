import { useTranslation } from 'react-i18next'
import { Notice } from '@/shared/ui'
import { useScoreEditorContext } from '../model/editor-context'

export function UnsavedNotice() {
  const { t } = useTranslation('editor')
  const { meta, actions } = useScoreEditorContext()
  return meta.unsaved ? <Notice line={t('unsaved')} onClose={actions.dismissUnsaved} /> : null
}
