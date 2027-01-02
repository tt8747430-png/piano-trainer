import { ScreenHeader } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { SettingsList } from '@/widgets/settings-screen'

export function SettingsPage() {
  const { t } = useTranslation('settings')
  return (
    <div className="flex flex-col gap-1">
      <ScreenHeader column="until-laptop" title={t('title')} back />
      <div className="page-column">
        <SettingsList />
      </div>
    </div>
  )
}
