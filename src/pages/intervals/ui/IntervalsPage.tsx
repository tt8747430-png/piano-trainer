import { SettingsGear } from '@piano/ui'
import { BackButton, ScreenHeader } from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { IntervalExplorer, type IntervalView } from '@/widgets/explorer'
import { PianoButton } from '@/widgets/collection'
import { IntervalSettings } from './IntervalSettings'

export function IntervalsPage() {
  const { t } = useTranslation('practice')
  const view = useSearch({ from: '/shell/practice/intervals' })
  const onChange = useSetSearch<IntervalView>()
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader
        title={t('pages.intervals')}
        back={<BackButton />}
        settings={
          <>
            <SettingsGear title={t('intervals.settings')}>
              <IntervalSettings />
            </SettingsGear>
            <PianoButton />
          </>
        }
      />
      <IntervalExplorer view={view} onChange={onChange} />
    </div>
  )
}
