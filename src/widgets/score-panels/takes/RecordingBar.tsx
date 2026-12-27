import { Square } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings } from '@/entities/settings'
import { useMidiDevices } from '@/features/playback'
import {
  RecordingChoices,
  barNumber,
  clockTime,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { beatUnit } from '@/shared/lib/music'
import { UnitNote } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'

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
  const { t } = useTranslation('editor')
  const { takes } = useScoreEditorContext()
  const tempo = useEditorState((state) => state.draft.tempo)
  const meter = useEditorState((state) => state.draft.meter)
  const device = useDeviceName()
  const going = takes.stage === 'counting' || takes.stage === 'recording'
  return (
    <section
      aria-label={t('recordingBar.label')}
      className="flex w-full max-w-3xl flex-col gap-2 card px-4 py-3"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <RecordingChoices
          tempo={
            <>
              <UnitNote unit={beatUnit(meter)} /> = {Math.round(tempo)}
            </>
          }
          countdown={!going}
        />
        <span className="min-w-0 truncate text-sm text-muted-foreground">{device}</span>
      </div>
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="size-3 shrink-0 rounded-pill bg-destructive motion-safe:animate-pulse"
        />
        <p role="status" className="min-w-0 flex-1">
          <Status />
        </p>
        <Button onClick={takes.stop}>
          <Square data-icon="inline-start" className="fill-current" />
          {t('recorder.stop')}
        </Button>
      </div>
    </section>
  )
}
