import { History } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { comboKeys, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import { RECALL_COMBO } from './recall-combo'

export interface BandRecord {
  readonly on: boolean
  readonly onToggle: () => void
  readonly onRecall: () => void
}

const ROW =
  'flex min-h-11 w-full items-center text-left text-[0.9375rem] transition-colors hover:bg-foreground/[0.04] focus-visible:-outline-offset-3'

export function RecordRow({ record }: { record: BandRecord }) {
  const { t } = useTranslation('player')
  const mac = useShortcutsPlatform()
  return (
    <>
      <button
        type="button"
        aria-pressed={record.on}
        onClick={record.onToggle}
        className={cn(ROW, 'gap-2.5 ps-3 pe-2')}
      >
        <span
          aria-hidden
          className={cn(
            'size-3 shrink-0 bg-recording',
            record.on ? 'rounded-[2px]' : 'rounded-pill',
          )}
        />
        <span className="flex-1">{t(record.on ? 'band.stopRecording' : 'band.record')}</span>
      </button>
      <button
        type="button"
        disabled={record.on}
        onClick={record.onRecall}
        className={cn(ROW, 'gap-2 border-t border-border ps-2.5 pe-2 disabled:opacity-50')}
      >
        <History aria-hidden className="size-4 shrink-0" />
        <span className="flex-1">{t('band.recall')}</span>
        <span className="hidden text-[0.8125rem] text-muted-foreground pointer-fine:inline">
          {comboKeys(RECALL_COMBO, mac).join(mac ? '' : ' ')}
        </span>
      </button>
    </>
  )
}
