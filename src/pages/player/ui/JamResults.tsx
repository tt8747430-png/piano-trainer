import { Badge, Button, ProgressBar } from '@piano/ui'
import { RunLegend, RunSummary } from '@piano/ui/music'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useQualityName } from '@/shared/i18n'
import { jamTally, weakestOf, type JamBar, type JamCount, type JamSetup } from '@/features/jam'
import { cn, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { printedNote } from '@piano/music'
import { AllPractice } from '@/widgets/player'
import { degreeNumeral } from '../model/jam-names'
import { JamTiles } from './JamTiles'

function StatRows<K>({
  title,
  rows,
  name,
}: {
  title: string
  rows: readonly JamCount<K>[]
  name: (row: JamCount<K>) => ReactNode
}) {
  const { t } = useTranslation('player')
  const weakest = weakestOf(rows)
  return (
    <section aria-label={title} className="flex min-w-0 flex-col gap-2">
      <h2 className="font-sans text-sm leading-natural font-semibold">{title}</h2>
      <ul className="card flex flex-col overflow-hidden rows-hairline">
        {rows.map((row) => (
          <li
            key={String(row.key)}
            className="flex min-h-12 items-center gap-3 px-4 py-2 large-text:flex-wrap large-text:gap-y-1"
          >
            {name(row)}
            {row.key === weakest ? <Badge tone="yellow">{t('jam.result.weakest')}</Badge> : null}
            <ProgressBar
              done={row.right}
              total={row.count}
              tone={row.right === row.count ? 'learned' : 'soft'}
              className="w-16 flex-none large-text:hidden"
            />
            <span className="min-w-13 shrink-0 text-right text-sm text-muted-foreground tabular-nums">
              {t('jam.result.ofAll', { right: row.right, count: row.count })}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function JamResults({
  title,
  setup,
  bars,
  best,
  attempt,
  onRetry,
  done,
}: {
  title: string
  setup: JamSetup
  bars: readonly JamBar[]
  best: number | null
  attempt: number
  onRetry: () => void
  done: () => void
}) {
  const { t } = useTranslation(['player', 'account', 'music'])
  const nameQuality = useQualityName()
  const laptop = useMediaQuery(LAPTOP)
  const tally = jamTally(bars)
  const r = 'account:profile.history.result'
  const acts = (
    <div className="grid gap-2 landscape-phone:grid-cols-2">
      <Button onClick={onRetry} size="large">
        {t(`${r}.retry`)}
      </Button>
      <Button tone="quiet" onClick={done} size="large">
        {t(`${r}.done`)}
      </Button>
    </div>
  )
  const legend = [
    ['right', 'onTime'],
    ['unsure', 'earlyOrLate'],
    ['wrong', 'wrongNotes'],
    ...(setup.own ? ([['wrong', 'again']] as const) : []),
    ['missed', 'missed'],
  ] as const
  return (
    <RunSummary
      title={title}
      accuracy={tally.accuracy}
      figures={[
        {
          figure: t('account:profile.history.accuracy', { percent: tally.accuracy }),
          sub: t('jam.result.ofAll', { right: tally.right, count: tally.count }),
          label: t(`${r}.accuracy`),
        },
        {
          figure: String(tally.onTime),
          sub: t('jam.result.ofRight', { count: tally.right }),
          label: t('jam.result.onTime'),
        },
        {
          figure: String(setup.tempo),
          unit: t('music:tempoForm.unit'),
          sub: t('jam.chordCount', { count: setup.length }),
          label: t(`${r}.tempo`),
        },
      ]}
      record={{ best, attempt }}
      actions={acts}
      foot={<AllPractice />}
    >
      <div className={cn('grid items-start', laptop ? 'grid-cols-2 gap-6' : 'gap-5')}>
        <StatRows
          title={t('jam.result.byQuality')}
          rows={tally.byQuality}
          name={(row) => (
            <span className="min-w-0 flex-1 large-text:basis-full large-text:hyphens-long-words">
              {nameQuality(row.key)}
            </span>
          )}
        />
        <StatRows
          title={t('jam.result.byDegree')}
          rows={tally.byDegree}
          name={(row) => (
            <>
              <span className="min-w-10 shrink-0 text-xl/[1.05] font-semibold">
                {degreeNumeral(row.key, setup.key)}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground large-text:min-w-fit">
                {printedNote(row.chord.root)}
              </span>
            </>
          )}
        />
      </div>
      <section aria-label={t('jam.result.jam')} className="flex flex-col gap-2">
        <h2 className="font-sans text-sm leading-natural font-semibold">{t('jam.result.jam')}</h2>
        <JamTiles bars={bars} columns={laptop ? 8 : 4} label={t('jam.result.jam')} grows={false} />
        <RunLegend
          entries={legend.map(([mark, word]) => ({ mark, word: t(`jam.result.${word}`) }))}
        />
      </section>
    </RunSummary>
  )
}
