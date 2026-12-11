import { useTranslation } from 'react-i18next'
import {
  RECORDER_COUNT_INS,
  selectRecorder,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setRecorderClick, setRecorderCountIn } from '@/features/set-preference'
import { Segmented } from '@/shared/ui'
import { Switch } from '@/shared/ui/primitives/switch'

export function RecordingChoices({ tempo, countdown }: { tempo: string; countdown: boolean }) {
  const { t } = useTranslation('common')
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
      <div data-setting="recorder.countIn" className="min-w-48">
        <Segmented
          label={t('recorderSettings.countIn')}
          compact
          disabled={!countdown}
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
    </>
  )
}
