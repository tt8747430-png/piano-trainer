import { use } from 'react'
import { useTranslation } from 'react-i18next'
import { Row } from '@/shared/ui'
import { OpenShortcutsContext } from './open-shortcuts'

export function ShortcutsButton() {
  const { t } = useTranslation('common')
  const open = use(OpenShortcutsContext)
  return <Row as="select" title={t('shortcuts.title')} onClick={open} />
}
