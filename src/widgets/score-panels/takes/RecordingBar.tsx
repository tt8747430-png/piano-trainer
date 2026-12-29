import { Button } from '@piano/ui'
import { Metronome, Square } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMidi, selectRecorder, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { useMidiDevices } from '@/features/playback'
import {
  barNumber,
  clockTime,
  setRecorderClick,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'

function useDeviceName(): string {
  const { t } = useTranslation('editor')
  const chosen = useSettings((state) => selectMidi(state).device)
  const first = useMidiDevices().find((device) => device.input)?.name
  const name = chosen ?? first
  return name ? t('recordingBar.device', { name }) : t('recordingBar.anyDevice')
}

function Status() {
  const { t } = useTranslation('editor')
  const { takes } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const now = useSyncExternalStore(takes.progress.subscribe, takes.progress.current)
  if (!now || now.stage === 'waiting') return <span>{t('recordingBar.playToStart')}</span>
  return (
    <span className="tabular-nums">
      <span className="font-semibold">
        {t(now.stage === 'counting' ? 'recorder.counting' : 'recorder.recording')}
      </span>{' '}
      {now.stage === 'counting'
        ? now.beat
        : `${t('recorder.bar', { n: barNumber(draft, takes.fromBar - 1 + now.bar) })} · ${clockTime(now.seconds * 1000)}`}
    </span>
  )
}

export function RecordingBar() {
  const { t } = useTranslation(['editor', 'common'])
  const { takes } = useScoreEditorContext()
  const settings = useSettingsStoreApi()
  const { click } = useSettings(selectRecorder)
  const device = useDeviceName()
  return (
    <section
      aria-label={t('recordingBar.label')}
      className="flex shrink-0 items-center gap-3 line-t bg-background px-4 py-2"
    >
      <span
        aria-hidden
        className="size-3 shrink-0 rounded-full bg-destructive motion-safe:animate-pulse"
      />
      <p role="status" className="min-w-0 flex-1">
        <Status />
      </p>
      <span className="hidden min-w-0 truncate text-sm text-muted-foreground laptop:inline">
        {device}
      </span>
      <Button
        tone="ghost"
        icon={Metronome}
        label={t('common:recorderSettings.metronome')}
        pressed={click}
        onClick={() => setRecorderClick(settings, !click)}
      />
      <Button icon={Square} onClick={takes.stop}>
        {t('recorder.stop')}
      </Button>
    </section>
  )
}
