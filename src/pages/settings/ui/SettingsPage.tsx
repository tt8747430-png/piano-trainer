import { Navigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useMediaQuery, WIDE } from '@piano/ui/lib'
import { BackButton, ScreenHeader } from '@/shared/ui'
import { SettingsList } from '@/widgets/settings-screen'

export function SettingsPage() {
  const { t } = useTranslation('settings')
  const wide = useMediaQuery(WIDE)
  if (wide) return <Navigate to="/settings/general" replace />
  return (
    <div className="flex flex-col gap-1">
      <ScreenHeader column title={t('title')} back={<BackButton />} />
      <div className="page-column">
        <SettingsList />
      </div>
    </div>
  )
}
