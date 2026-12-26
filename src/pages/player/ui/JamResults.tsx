import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useQualityName } from '@/shared/i18n'
import { jamTally, weakestOf, type JamBar, type JamCount, type JamSetup } from '@/features/jam'
import { cn, LAPTOP, useMediaQuery } from '@/shared/lib'
import { printedNote } from '@/shared/lib/music'
import { Docked } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { AllPractice, RunHero, StatTile } from '@/widgets/player'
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
            {row.key === weakest ? (
              <span className="flex h-6 shrink-0 items-center rounded-control bg-paint-yellow px-2 text-xs font-semibold text-on-paint-yellow">
                {t('jam.result.weakest')}
              </span>
            ) : null}
            <span
              aria-hidden
              className="h-1.5 w-16 shrink-0 overflow-hidden rounded-pill bg-muted large-text:hidden"
            >
              <span
                className={cn(
                  'block h-full',
                  row.right === row.count ? 'bg-on-paint-grass' : 'bg-on-paint-yellow',
                )}
                style={{ width: `${(100 * row.right) / row.count}%` }}
              />
            </span>
            <span className="min-w-13 shrink-0 text-right text-subhead text-muted-foreground tabular-nums">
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
    <div className="grid gap-2">
      <Button size="lg" onClick={onRetry}>
        {t(`${r}.retry`)}
      </Button>
      <Button variant="quiet" size="lg" onClick={done}>
        {t(`${r}.done`)}
      </Button>
    </div>
  )
  const foot = (
    <div className="flex flex-col items-center">
      <p className="text-center text-subhead text-muted-foreground tabular-nums">
        {best !== null && best > tally.accuracy
          ? t(`${r}.bestAt`, { percent: best, attempt })
          : t(`${r}.newBestAt`, { attempt })}
      </p>
      <AllPractice />
    </div>
  )
  const legend = [
    ['✓', 'text-on-paint-grass', 'onTime'],
    ['●', 'text-on-paint-yellow', 'earlyOrLate'],
    ['●', 'text-destructive', 'wrongNotes'],
    ...(setup.own ? ([['●', 'text-destructive', 'again']] as const) : []),
    ['●', 'text-muted-foreground', 'missed'],
  ] as const
  return (
    <div
      className={cn(
        'mx-auto flex w-full flex-col',
        laptop ? 'max-w-190 gap-6 pt-6 pb-12' : 'gap-5 pt-2 pb-docked-8',
      )}
    >
      <RunHero accuracy={tally.accuracy} title={title} />
      <dl className={cn('grid grid-cols-3 large-text:grid-cols-1', laptop ? 'gap-4' : 'gap-3')}>
        <StatTile
          figure={t('account:profile.history.accuracy', { percent: tally.accuracy })}
          sub={t('jam.result.ofAll', { right: tally.right, count: tally.count })}
          label={t(`${r}.accuracy`)}
        />
        <StatTile
          figure={String(tally.onTime)}
          sub={t('jam.result.ofRight', { count: tally.right })}
          label={t('jam.result.onTime')}
        />
        <StatTile
          figure={String(setup.tempo)}
          unit={t('music:tempoField.unit')}
          sub={t('jam.chordCount', { count: setup.length })}
          label={t(`${r}.tempo`)}
        />
      </dl>
      <div className={cn('grid items-start', laptop ? 'grid-cols-2 gap-6' : 'gap-5')}>
        <StatRows
          title={t('jam.result.byQuality')}
          rows={tally.byQuality}
          name={(row) => (
            <span className="min-w-0 flex-1 truncate large-text:basis-full large-text:whitespace-normal large-text:hyphens-long-words">
              {nameQuality(row.key)}
            </span>
          )}
        />
        <StatRows
          title={t('jam.result.byDegree')}
          rows={tally.byDegree}
          name={(row) => (
            <>
              <span className="min-w-10 shrink-0 font-display text-xl/[1.05] font-bold">
                {degreeNumeral(row.key, setup.key)}
              </span>
              <span className="min-w-0 flex-1 truncate text-subhead text-muted-foreground large-text:min-w-fit">
                {printedNote(row.chord.root)}
              </span>
            </>
          )}
        />
      </div>
      <section aria-label={t('jam.result.jam')} className="flex flex-col gap-2">
        <h2 className="font-sans text-sm leading-natural font-semibold">{t('jam.result.jam')}</h2>
        <JamTiles bars={bars} columns={laptop ? 8 : 4} label={t('jam.result.jam')} grows={false} />
        <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-footnote leading-natural text-muted-foreground">
          {legend.map(([dot, ink, word]) => (
            <span key={word}>
              <b className={ink}>{dot}</b> {t(`jam.result.${word}`)}
            </span>
          ))}
        </p>
      </section>
      {laptop ? (
        <div className="mx-auto flex w-full max-w-100 flex-col gap-4">
          {acts}
          {foot}
        </div>
      ) : (
        <>
          {foot}
          <Docked className="pt-3 pb-0">{acts}</Docked>
        </>
      )}
    </div>
  )
}
