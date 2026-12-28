import { Settings } from 'lucide-react'
import { KeyboardSettings } from '@/features/playback'
import { BackButton, ScreenHeader, Button, Sheet } from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { IntervalExplorer, type IntervalView } from '@/widgets/explorer'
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
            <Sheet
              laptop="side"
              title={t('intervals.settings')}
              button={<Button icon={Settings} label={t('intervals.settings')} />}
            >
              <IntervalSettings />
            </Sheet>
            <KeyboardSettings />
          </>
        }
      />
      <IntervalExplorer view={view} onChange={onChange} />
    </div>
  )
}
