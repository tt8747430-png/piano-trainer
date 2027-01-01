import { Badge, Button, Group, ProgressBar, PlayButton } from '@piano/ui'
import { RunSummary } from '@piano/ui/music'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useQualityName } from '@/shared/i18n'
import { AgainFromKeys } from '@/features/playback'
import { jamTally, weakestOf, type JamBar, type JamCount, type JamSetup } from '@/features/jam'
import { cn, LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { printedNote } from '@piano/music'
import { AllPractice } from '@/widgets/player'
import { NextToday } from '@/widgets/practice-days'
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
    <Group list title={title} className="min-w-0">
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
            tone={row.right === row.count ? 'green' : 'soft'}
            className="w-16 flex-none large-text:hidden"
          />
          <span className="min-w-13 shrink-0 text-right text-sm text-muted-foreground tabular-nums">
            {t('jam.result.ofAll', { right: row.right, count: row.count })}
          </span>
        </li>
      ))}
    </Group>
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
  const { t } = useTranslation(['player', 'music'])
  const nameQuality = useQualityName()
  const laptop = useMediaQuery(LAPTOP)
  const tally = jamTally(bars)
  const r = 'music:run'
  const acts = (
    <>
      <PlayButton playing={false} onPlay={onRetry} size="large">
        {t(`${r}.retry`)}
      </PlayButton>
      <Button tone="outline" onClick={done} size="large">
        {t(`${r}.done`)}
      </Button>
    </>
  )
  return (
    <RunSummary
      title={title}
      accuracy={tally.accuracy}
      figures={[
        {
          figure: t('music:run.percent', { percent: tally.accuracy }),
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
          unit: t('music:tempoPicker.unit'),
          sub: t('jam.chordCount', { count: setup.length }),
          label: t(`${r}.tempo`),
        },
      ]}
      record={{ best, attempt }}
      actions={acts}
      foot={
        <>
          <AgainFromKeys onAgain={onRetry} />
          <div className="my-4 w-full empty:hidden">
            <NextToday />
          </div>
          <AllPractice />
        </>
      }
    >
      <div className={cn('grid items-start', laptop ? 'grid-cols-2 gap-6' : 'gap-6')}>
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
              <span className="min-w-10 shrink-0 text-xl/tight font-semibold">
                {degreeNumeral(row.key, setup.key)}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground large-text:min-w-fit">
                {printedNote(row.chord.root)}
              </span>
            </>
          )}
        />
      </div>
      <Group surface="bare" title={t('jam.result.jam')}>
        <JamTiles bars={bars} label={t('jam.result.jam')} grows={false} />
      </Group>
    </RunSummary>
  )
}
