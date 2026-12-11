import { useTranslation } from 'react-i18next'
import { barOf, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setBar } from '@/features/set-preference'
import { SettingsGroup } from '@/shared/ui'
import { BarEditor, BarPreview } from '@/widgets/bar-editor'
import { SettingsScreen } from '@/widgets/settings-screen'

export function SelectToolbarPage() {
  const { t } = useTranslation('settings')
  const settings = useSettingsStoreApi()
  const bar = useSettings((state) => barOf(state.bars, 'select.songs'))
  return (
    <SettingsScreen title={t('pages.selectionToolbar')}>
      <BarPreview bar={bar} />
      <SettingsGroup bare title={t('bars.songs')}>
        <BarEditor
          surface="select.songs"
          bar={bar}
          label={t('pages.selectionToolbar')}
          onChange={(acts) => setBar(settings, 'select.songs', acts)}
        />
      </SettingsGroup>
    </SettingsScreen>
  )
}
