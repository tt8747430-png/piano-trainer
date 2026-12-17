import { useTranslation } from 'react-i18next'
import { selectTheme, THEMES, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setTheme } from '@/features/preferences'
import { Group, Row } from '@/shared/ui'
import { SettingsScreen, useSettingsDialog } from '@/widgets/settings-screen'
import { AppearanceChoice } from './GeneralChoices'

export function AppearancePage() {
  const { t } = useTranslation('settings')
  const settings = useSettingsStoreApi()
  const theme = useSettings(selectTheme)
  const inDialog = useSettingsDialog() !== null
  const choice = (
    <AppearanceChoice
      label={t('theme.label')}
      row={inDialog}
      value={theme}
      options={THEMES.map((value) => ({ value, label: t(`theme.${value}`) }))}
      onChange={(value) => setTheme(settings, value)}
    />
  )
  return (
    <SettingsScreen title={t('pages.appearance')}>
      {inDialog ? (
        <Group>
          <Row as="static" title={t('theme.row')} setting="theme" control={<>{choice}</>} />
        </Group>
      ) : (
        <div data-setting="theme">{choice}</div>
      )}
    </SettingsScreen>
  )
}
