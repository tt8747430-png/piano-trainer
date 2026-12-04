import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'

export interface BandRecord {
  readonly on: boolean
  readonly onToggle: () => void
}

export function RecordRow({ record }: { record: BandRecord }) {
  const { t } = useTranslation('player')
  return (
    <button
      type="button"
      aria-pressed={record.on}
      onClick={record.onToggle}
      className="flex min-h-11 w-full items-center gap-2.5 ps-3 pe-2 text-left text-[0.9375rem] transition-colors hover:bg-foreground/[0.04] focus-visible:-outline-offset-3"
    >
      <span
        aria-hidden
        className={cn('size-3 shrink-0 bg-recording', record.on ? 'rounded-[2px]' : 'rounded-pill')}
      />
      <span className="flex-1">{t(record.on ? 'band.stopRecording' : 'band.record')}</span>
    </button>
  )
}
