import { useTranslation } from 'react-i18next'
import { takeWrittenBar, useTakesStoreApi, type Take } from '@/entities/take'
import { keepTakeBars } from '@/features/manage-items'
import { printedBarNumber, type BarMarks } from '@piano/music'
import { confirm, Group, Row, Stepper } from '@piano/ui'
import { wholeTake, type KeptBars } from './kept-bars'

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
  const askToKeep = async () => {
    const yes = await confirm({
      title: t('take.keeping.title', numbered),
      body: t('take.keeping.body'),
      action: t('take.keeping.confirm'),
      cancel: t('take.keeping.cancel'),
    })
    if (yes) keep()
  }
  const whole = wholeTake(take)
  const said = (k: number) => printedBarNumber(bars, takeWrittenBar(take, k), pickup)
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
  const heard = Array.from(
    { length: whole.last - whole.first + 1 },
    (_, index) => whole.first + index,
  )
  return (
    <Group title={t('take.keep')}>
      {rows.map((row) => (
        <div
          key={row.key}
          className="flex min-h-14 items-center justify-between gap-3 py-1.5 ps-4 pe-3"
        >
          <span className="min-w-0">{row.label}</span>
          <Stepper
            label={row.label}
            value={row.value}
            values={heard}
            onChange={row.set}
            format={said}
          />
        </div>
      ))}
      <Row
        tone="link"
        title={t('take.keepIt', numbered)}
        reason={
          kept.first === whole.first && kept.last === whole.last ? t('take.allKept') : undefined
        }
        onClick={() => void askToKeep()}
      />
    </Group>
  )
}
