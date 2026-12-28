import { Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { StatusMessage } from '@piano/ui'

export function TrashEmpty() {
  const { t } = useTranslation('songs')
  return (
    <StatusMessage
      icon={Trash2}
      title={t('trash.empty.title')}
      description={t('trash.empty.description')}
    />
  )
}
