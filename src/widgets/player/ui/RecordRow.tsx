import { Row } from '@piano/ui'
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
  const { t } = useTranslation('player')
  const mac = useShortcutsPlatform()
  return (
    <>
      <Row
        aria-pressed={record.on}
        lead={
          <span aria-hidden className="grid w-5 shrink-0 place-items-center">
            <span className={cn('size-3 bg-destructive', !record.on && 'rounded-full')} />
          </span>
        }
        title={t(record.on ? 'playerBar.stopRecording' : 'playerBar.record')}
        onClick={record.onToggle}
      />
      <Row
        icon={History}
        title={t('playerBar.recall')}
        disabled={record.on}
        keys={comboKeys(RECALL_COMBO, mac).join(mac ? '' : ' ')}
        onClick={record.onRecall}
      />
    </>
  )
}
