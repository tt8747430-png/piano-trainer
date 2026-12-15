import { use } from 'react'
import { useTranslation } from 'react-i18next'
import { GroupLink } from '@/shared/ui'
import { OpenShortcutsContext } from './open-shortcuts'

export function ShortcutsButton() {
  const { t } = useTranslation('common')
  const open = use(OpenShortcutsContext)
  return <GroupLink label={t('shortcuts.title')} onClick={open} />
}
