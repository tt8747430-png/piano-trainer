import { Settings } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SheetTrigger } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'

export function SetupTrigger() {
  const { t } = useTranslation('player')
  return (
    <SheetTrigger
      render={
        <Button
          variant="tool"
          size="icon"
          aria-label={t('settingsPage.open')}
          title={t('settingsPage.open')}
        />
      }
    >
      <Settings aria-hidden />
    </SheetTrigger>
  )
}
