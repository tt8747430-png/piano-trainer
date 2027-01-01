import { Check, RotateCcw, Star } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, LAPTOP, unbroken, useMediaQuery } from '../lib'
import { useEmbeddedPage } from '../lib/embedded-page'
import { IconTile } from '../IconTile'
import { ScreenFooter } from '../ScreenFooter'
import { VERDICT_INK, VERDICT_SHAPE, type VerdictMark } from './verdict-shape'

const GOOD_RUN = 80

const ACTIONS =
  'flex flex-wrap gap-3 *:max-w-full *:flex-1 *:first:basis-full landscape-phone:flex-nowrap landscape-phone:*:first:basis-0 lg:flex-nowrap lg:justify-center lg:*:min-w-40 lg:*:flex-none lg:*:first:basis-auto'

const VERDICTS = {
  perfect: { icon: Star, paint: 'yellow' },
  good: { icon: Check, paint: 'grass' },
  practice: { icon: RotateCcw, paint: 'sky' },
} as const

export interface RunFigure {
  readonly figure: string
  readonly unit?: string
  readonly sub?: string
  readonly label: string
}

interface RunBest {
  readonly best: number | null
  readonly attempt?: number
  readonly part?: boolean
  readonly fastest?: string | undefined
}

function Figure({ figure, unit, sub, label }: RunFigure) {
  return (
    <div className="flex min-w-0 flex-col gap-1 card px-3 py-4 sm:px-4 small-phone:px-2 narrow-phone:px-4 narrow-phone:flex-row narrow-phone:items-baseline narrow-phone:gap-x-3 narrow-phone:py-3 large-text:flex-col large-text:items-start">
      <dt className="order-2 text-sm narrow-phone:order-1 narrow-phone:me-auto leading-tight font-semibold text-muted-foreground">
        {label}
      </dt>
      <dd className="order-1 flex flex-wrap narrow-phone:order-3 narrow-phone:shrink-0 narrow-phone:flex-nowrap large-text:order-2 large-text:flex-wrap items-baseline gap-x-1 text-2xl leading-tight font-semibold tracking-title tabular-nums">
        <span className="whitespace-nowrap">{figure}</span>
        {unit ? (
          <span className="text-xs font-semibold tracking-normal whitespace-nowrap text-muted-foreground sm:text-sm">
            {unit}
          </span>
        ) : null}
      </dd>
      {sub ? (
        <dd className="order-3 text-sm narrow-phone:order-2 large-text:order-3 leading-tight text-muted-foreground tabular-nums">
          {sub}
        </dd>
      ) : null}
    </div>
  )
}

function Heading({
  title,
  accuracy = GOOD_RUN,
  line,
  tag: Title,
}: {
  title: string
  accuracy: number | undefined
  line?: string
  tag: 'h1' | 'h2'
}) {
  const verdict = accuracy === 100 ? 'perfect' : accuracy >= GOOD_RUN ? 'good' : 'practice'
  const heading = useRef<HTMLHeadingElement>(null)
  const embedded = useEmbeddedPage()
  useEffect(() => {
    if (!embedded) heading.current?.focus({ preventScroll: true })
  }, [embedded])
  return (
    <div className="flex flex-col items-center gap-2 text-center landscape-phone:flex-row landscape-phone:flex-wrap landscape-phone:justify-center landscape-phone:gap-x-3">
      <IconTile
        {...VERDICTS[verdict]}
        size="card"
        className="landscape-phone:size-11 landscape-phone:rounded-control"
      />
      <Title
        ref={heading}
        tabIndex={-1}
        className="mt-2 text-2xl leading-tight font-semibold tracking-title text-balance outline-none landscape-phone:mt-0"
      >
        {unbroken(title)}
      </Title>
      {line ? <p className="text-muted-foreground tabular-nums">{unbroken(line)}</p> : null}
    </div>
  )
}

interface LegendEntry {
  readonly mark: VerdictMark
  readonly word: string
}

function Legend({ entries }: { entries: readonly LegendEntry[] }) {
  return (
    <p className="-mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm lg:-mt-4 leading-tight text-muted-foreground">
      {entries.map(({ mark, word }) => (
        <span key={word}>
          <b className="font-semibold" style={{ color: VERDICT_INK[mark] }}>
            {VERDICT_SHAPE[mark]}
          </b>{' '}
          {word}
        </span>
      ))}
    </p>
  )
}

function useBestSaid(
  accuracy: number | undefined,
  { best, attempt, part = false }: RunBest,
): string | null {
  const { t } = useTranslation('music')
  const r = 'run'
  const before = best ?? 0
  if (accuracy === undefined) return null
  if (attempt === undefined) {
    if (before === 0) return null
    return accuracy === before ? t(`${r}.newBest`) : t(`${r}.best`, { percent: before })
  }
  if (before > 0 && accuracy > before && !part) return t(`${r}.newBestAt`, { attempt })
  return before > 0
    ? t(`${r}.bestAt`, { percent: before, attempt })
    : t(`${r}.attempt`, { attempt })
}

const NO_RECORD: RunBest = { best: null }

export function RunSummary({
  title,
  tag = 'h1',
  accuracy,
  line,
  figures,
  record = NO_RECORD,
  actions,
  foot,
  legend,
  children,
}: {
  title: string
  tag?: 'h1' | 'h2'
  accuracy: number | undefined
  line?: string
  figures: readonly RunFigure[]
  record?: RunBest
  actions?: ReactNode
  foot?: ReactNode
  legend?: readonly LegendEntry[] | undefined
  children?: ReactNode
}) {
  const laptop = useMediaQuery(LAPTOP)
  const said = [useBestSaid(accuracy, record), record.fastest].filter(Boolean).join(' · ')
  const closing =
    said || foot ? (
      <div className="flex flex-col items-center">
        {said ? (
          <p className="text-center text-sm text-balance text-muted-foreground tabular-nums">
            {said}
          </p>
        ) : null}
        {foot}
      </div>
    ) : null
  return (
    <div
      className={cn(
        'mx-auto flex w-full flex-col',
        laptop ? 'max-w-190 gap-6 pt-6 pb-4' : 'gap-4 pt-2 pb-screen-footer-8',
      )}
    >
      <Heading title={title} tag={tag} accuracy={accuracy} {...(line ? { line } : {})} />
      <dl
        className={cn(
          'grid narrow-phone:grid-cols-1',
          figures.length === 2 ? 'grid-cols-2' : 'grid-cols-3',
          laptop ? 'gap-4' : 'gap-3 narrow-phone:gap-2',
        )}
      >
        {figures.map((each) => (
          <Figure key={each.label} {...each} />
        ))}
      </dl>
      {children}
      {legend ? <Legend entries={legend} /> : null}
      {closing}
      {!actions ? null : laptop ? (
        <div className="sticky bottom-0 z-dock -mx-1 border-t border-border bg-background px-1 py-4">
          <div className={ACTIONS}>{actions}</div>
        </div>
      ) : (
        <ScreenFooter className="pt-3 pb-4">
          <div className={ACTIONS}>{actions}</div>
        </ScreenFooter>
      )}
    </div>
  )
}
