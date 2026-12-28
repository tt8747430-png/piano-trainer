import { Archive } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { StatusMessage } from '@piano/ui'

export function ArchiveEmpty() {
  const { t } = useTranslation('songs')
  return (
    <StatusMessage
      icon={Archive}
      title={t('archive.empty.title')}
      description={t('archive.empty.description')}
    />
  )
}
