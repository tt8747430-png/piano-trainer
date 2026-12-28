import { History } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { comboKeys, useShortcutsPlatform } from '@piano/ui/lib'
import { RECALL_COMBO } from './recall-combo'

export interface PlayerBarRecord {
  readonly on: boolean
  readonly onToggle: () => void
  readonly onRecall: () => void
}

const ROW =
  'flex min-h-11 w-full items-center text-left text-subhead transition-colors hover:bg-foreground/[0.04] focus-visible:-outline-offset-3'

export function RecordRow({ record }: { record: PlayerBarRecord }) {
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
            'size-3 shrink-0 bg-destructive',
            record.on ? 'rounded-[2px]' : 'rounded-control',
          )}
        />
        <span className="flex-1">
          {t(record.on ? 'playerBar.stopRecording' : 'playerBar.record')}
        </span>
      </button>
      <button
        type="button"
        disabled={record.on}
        onClick={record.onRecall}
        className={cn(ROW, 'gap-2 border-t border-border ps-2.5 pe-2 disabled:opacity-50')}
      >
        <History aria-hidden className="size-4 shrink-0" />
        <span className="flex-1">{t('playerBar.recall')}</span>
        <span className="hidden text-footnote text-muted-foreground pointer-fine:inline">
          {comboKeys(RECALL_COMBO, mac).join(mac ? '' : ' ')}
        </span>
      </button>
    </>
  )
}
