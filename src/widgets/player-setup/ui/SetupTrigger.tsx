import { Settings } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SheetTrigger, Button } from '@piano/ui'

export function SetupTrigger() {
  const { t } = useTranslation('player')
  return (
    <SheetTrigger render={<Button tone="ghost" icon={Settings} label={t('settingsPage.open')} />} />
  )
}
