import {
  RECORDER_COUNT_INS,
  selectRecorder,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setRecorderCountIn } from '@/features/edit-score'
import { Picker, Row, useRowSurface } from '@piano/ui'
import { cn, comboKeys, useShortcutsPlatform } from '@piano/ui/lib'
import { History } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { RECALL_COMBO } from './recall-combo'

export interface PlayerBarRecord {
  readonly on: boolean
  readonly onToggle: () => void
  readonly onRecall: () => void
}

export function RecordRow({ record }: { record: PlayerBarRecord }) {
  const { t } = useTranslation(['player', 'common'])
  const mac = useShortcutsPlatform()
  const phone = useRowSurface() === 'card'
  const settings = useSettingsStoreApi()
  const { countIn } = useSettings(selectRecorder)
  return (
    <>
      <Row
        tone="link"
        lead={
          <span aria-hidden className="grid w-5 shrink-0 place-items-center">
            <span className={cn('size-3 bg-destructive', !record.on && 'rounded-full')} />
          </span>
        }
        title={t(record.on ? 'playerBar.stopRecording' : 'playerBar.record')}
        onClick={record.onToggle}
      />
      <Row
        as="static"
        title={t('common:recorderSettings.countIn')}
        setting="recorder.countIn"
        control={
          <Picker
            look="quiet"
            align="end"
            label={t('common:recorderSettings.countIn')}
            value={countIn}
            options={RECORDER_COUNT_INS.map((bars) => ({
              value: bars,
              label: t(`common:recorderSettings.countIns.${bars}`),
            }))}
            onChange={(bars) => setRecorderCountIn(settings, bars)}
          />
        }
      />
      <Row
        tone="link"
        icon={History}
        title={t('playerBar.recall')}
        disabled={record.on}
        keys={phone ? undefined : comboKeys(RECALL_COMBO, mac).join(mac ? '' : ' ')}
        onClick={record.onRecall}
      />
    </>
  )
}
