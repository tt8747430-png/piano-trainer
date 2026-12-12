import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useTakesStoreApi, type Take } from '@/entities/take'
import { keepTakeBars } from '@/features/manage-items'
import { printedBarNumber, type BarMarks } from '@/shared/lib/music'
import { RowButton, ConfirmDialog, SettingsGroup, Stepper } from '@/shared/ui'
import { wholeTake, type KeptBars } from '../model/kept-bars'

export function KeepBars({
  take,
  kept,
  pickup,
  bars,
  onChange,
}: {
  take: Take
  kept: KeptBars
  pickup: boolean
  bars: readonly BarMarks[]
  onChange: (kept: KeptBars) => void
}) {
  const { t } = useTranslation('editor')
  const store = useTakesStoreApi()
  const [asking, setAsking] = useState(false)
  const whole = wholeTake(take)
  const said = (k: number) => printedBarNumber(bars, take.fromBar - 1 + k, pickup)
  const numbered = { first: said(kept.first), last: said(kept.last) }
  const keep = () => {
    keepTakeBars(store, take.id, kept.first, kept.last)
    onChange({ first: 0, last: kept.last - kept.first })
  }
  const rows = [
    {
      key: 'first',
      label: t('take.first'),
      value: kept.first,
      set: (first: number) => onChange({ first, last: Math.max(first, kept.last) }),
    },
    {
      key: 'last',
      label: t('take.last'),
      value: kept.last,
      set: (last: number) => onChange({ first: Math.min(kept.first, last), last }),
    },
  ] as const
  return (
    <SettingsGroup title={t('take.keep')} flush>
      {rows.map((row) => (
        <div
          key={row.key}
          className="flex min-h-14 items-center justify-between gap-3 py-1.5 ps-4 pe-3"
        >
          <span className="min-w-0">{row.label}</span>
          <Stepper
            label={row.label}
            value={take.fromBar + row.value}
            min={take.fromBar + whole.first}
            max={take.fromBar + whole.last}
            onChange={(bar) => row.set(bar - take.fromBar)}
            format={(bar) => String(printedBarNumber(bars, bar - 1, pickup))}
            decrease={`${row.label} −`}
            increase={`${row.label} +`}
          />
        </div>
      ))}
      <RowButton
        tone="link"
        title={t('take.keepIt', numbered)}
        disabled={kept.first === whole.first && kept.last === whole.last}
        onClick={() => setAsking(true)}
      />
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={t('take.keeping.title', numbered)}
        body={t('take.keeping.body')}
        cancel={t('take.keeping.cancel')}
        action={t('take.keeping.confirm')}
        onConfirm={keep}
      />
    </SettingsGroup>
  )
}
