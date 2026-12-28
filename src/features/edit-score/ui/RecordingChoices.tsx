import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  RECORDER_COUNT_INS,
  selectRecorder,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setRecorderClick, setRecorderCountIn } from '../set-recorder-click'
import { Choice } from '@piano/ui'
import { Switch } from '@piano/ui/primitives/switch'

export function RecordingChoices({ tempo, countdown }: { tempo: ReactNode; countdown: boolean }) {
  const { t } = useTranslation(['common', 'editor'])
  const settings = useSettingsStoreApi()
  const { click, countIn } = useSettings(selectRecorder)
  return (
    <>
      <label data-setting="recorder.click" className="flex items-center gap-2">
        <Switch
          checked={click}
          onCheckedChange={(on) => setRecorderClick(settings, on)}
          aria-label={t('recorderSettings.metronome')}
        />
        <span aria-hidden>{t('recorderSettings.metronome')}</span>
        <span className="text-muted-foreground tabular-nums">{tempo}</span>
      </label>
      <div data-setting="recorder.countIn" className="flex items-center gap-2 large-text:flex-wrap">
        <span aria-hidden>{t('recorderSettings.countIn')}</span>
        <div className="min-w-48">
          <Choice
            label={t('recorderSettings.countIn')}
            reason={countdown ? undefined : t('editor:reason.whileRecording')}
            value={String(countIn)}
            options={RECORDER_COUNT_INS.map((bars) => ({
              value: String(bars),
              label: t(`recorderSettings.countIns.${bars}`),
            }))}
            onChange={(bars) => {
              const countIn = RECORDER_COUNT_INS.find((each) => String(each) === bars)
              if (countIn !== undefined) setRecorderCountIn(settings, countIn)
            }}
          />
        </div>
      </div>
    </>
  )
}
