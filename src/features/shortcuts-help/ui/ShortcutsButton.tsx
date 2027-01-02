import { useTranslation } from 'react-i18next'
import { Row } from '@piano/ui'
import { useOpenShortcuts } from './open-shortcuts'

export function ShortcutsButton() {
  const { t } = useTranslation('common')
  const open = useOpenShortcuts()
  return (
    <Row as="select" setting="keyboard.shortcuts" title={t('shortcuts.title')} onClick={open} />
  )
}
