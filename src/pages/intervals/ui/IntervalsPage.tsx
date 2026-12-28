import { Settings } from 'lucide-react'
import { PianoButton } from '@/features/playback'
import { ScreenHeader, Button, Sheet } from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { IntervalExplorer } from './IntervalExplorer'
import type { IntervalView } from '../model/interval-view'
import { IntervalSettings } from './IntervalSettings'

export function IntervalsPage() {
  const { t } = useTranslation('practice')
  const view = useSearch({ from: '/shell/practice/intervals' })
  const onChange = useSetSearch<IntervalView>()
  return (
    <div className="flex flex-col gap-4">
      <ScreenHeader
        title={t('pages.intervals')}
        back
        settings={
          <>
            <Sheet
              laptop="side"
              title={t('intervals.settings')}
              button={<Button icon={Settings} label={t('intervals.settings')} />}
            >
              <IntervalSettings />
            </Sheet>
            <PianoButton />
          </>
        }
      />
      <IntervalExplorer view={view} onChange={onChange} />
    </div>
  )
}
