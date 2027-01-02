import { clockTime } from '@/shared/lib'
import { Button } from '@piano/ui'
import { Metronome, Square } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { selectRecorder, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { useMidiSummary } from '@/features/playback'
import { setRecorderClick, type RecorderProgressSource } from '@/features/edit-score'

interface Recording {
  readonly progress: RecorderProgressSource
  readonly barNumber: (bar: number) => number
}

function Status({ progress, barNumber }: Recording) {
  const { t } = useTranslation('editor')
  const now = useSyncExternalStore(progress.subscribe, progress.current)
  if (!now || now.stage === 'waiting') return <span>{t('recordingBar.playToStart')}</span>
  return (
    <span className="text-sm tabular-nums lg:text-base">
      <span className="block font-semibold lg:inline">
        {t(now.stage === 'counting' ? 'recorder.counting' : 'recorder.recording')}
      </span>{' '}
      {now.stage === 'counting'
        ? now.beat
        : `${t('recorder.bar', { n: barNumber(now.bar) })} · ${clockTime(now.seconds * 1000)}`}
    </span>
  )
}

export function RecordingBar({
  onStop,
  ...recording
}: Recording & { readonly onStop: () => void }) {
  const { t } = useTranslation(['editor', 'common'])
  const settings = useSettingsStoreApi()
  const { click } = useSettings(selectRecorder)
  const keyboard = useMidiSummary()
  return (
    <section
      aria-label={t('recordingBar.label')}
      className="flex shrink-0 items-center gap-3 line-t bg-card px-4 py-2"
    >
      <span
        aria-hidden
        className="size-3 shrink-0 rounded-full bg-destructive motion-safe:animate-pulse"
      />
      <p role="status" className="min-w-0 flex-1">
        <Status {...recording} />
      </p>
      <span className="hidden min-w-0 truncate text-sm text-muted-foreground lg:inline">
        {t('recordingBar.device', { name: keyboard })}
      </span>
      <Button
        tone="ghost"
        icon={Metronome}
        label={t('common:recorderSettings.metronome')}
        pressed={click}
        onClick={() => setRecorderClick(settings, !click)}
      />
      <Button tone="quiet-yellow" icon={Square} onClick={onStop}>
        {t('recorder.stop')}
      </Button>
    </section>
  )
}
