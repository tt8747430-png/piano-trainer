import { BackButton, ScreenHeader, SettingsButton } from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { IntervalExplorer, type IntervalView } from '@/widgets/explorer'
import { KeyboardSettingsButton } from '@/widgets/collection'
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
            <SettingsButton label={t('intervals.settings')}>
              <IntervalSettings />
            </SettingsButton>
            <KeyboardSettingsButton />
          </>
        }
      />
      <IntervalExplorer view={view} onChange={onChange} />
    </div>
  )
}
