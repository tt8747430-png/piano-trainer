import { useTranslation } from 'react-i18next'
import {
  selectSystemTextSize,
  selectTheme,
  THEMES,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setSystemTextSize, setTheme } from '@/features/preferences'
import { Group, Row } from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { AppearanceChoice } from './AppearanceChoice'

export function AppearancePage() {
  const { t } = useTranslation('settings')
  const settings = useSettingsStoreApi()
  const theme = useSettings(selectTheme)
  const systemTextSize = useSettings(selectSystemTextSize)
  const choice = (
    <AppearanceChoice
      label={t('theme.label')}
      value={theme}
      options={THEMES.map((value) => ({ value, label: t(`theme.${value}`) }))}
      onChange={(value) => setTheme(settings, value)}
    />
  )
  return (
    <SettingsScreen title={t('pages.appearance')}>
      <div data-setting="theme">{choice}</div>
      <Group>
        <Row
          as="switch"
          setting="systemTextSize"
          title={t('textSize.system')}
          description={t('textSize.systemHow')}
          checked={systemTextSize}
          onCheckedChange={(on) => setSystemTextSize(settings, on)}
        />
      </Group>
    </SettingsScreen>
  )
}
