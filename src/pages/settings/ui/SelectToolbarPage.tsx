import { useTranslation } from 'react-i18next'
import { barOf, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setBar } from '@/features/preferences'
import { BarEditor, BarPreview, SettingsScreen } from '@/widgets/settings-screen'

export function SelectToolbarPage() {
  const { t } = useTranslation('settings')
  const settings = useSettingsStoreApi()
  const bar = useSettings((state) => barOf(state.bars, 'select.songs'))
  return (
    <SettingsScreen title={t('pages.selectionToolbar')}>
      <BarPreview bar={bar} />
      <BarEditor
        surface="select.songs"
        bar={bar}
        title={t('bars.songs')}
        onChange={(actions) => setBar(settings, 'select.songs', actions)}
      />
    </SettingsScreen>
  )
}
