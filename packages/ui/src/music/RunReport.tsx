import { Check, RotateCcw, Star } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, LAPTOP, useMediaQuery } from '../lib'
import { useEmbeddedPage } from '../lib/embedded-page'
import { ScreenFooter } from '../ScreenFooter'
import { StatTile } from '../StatTile'

const GOOD_RUN = 80

const VERDICTS = {
  perfect: { Icon: Star, paint: 'bg-tint-yellow text-tint-yellow-text', fill: 'fill-current' },
  good: { Icon: Check, paint: 'bg-success-soft text-success', fill: undefined },
  practice: { Icon: RotateCcw, paint: 'bg-muted text-muted-foreground', fill: undefined },
} as const

export interface RunFigure {
  readonly figure: string
  readonly unit?: string
  readonly sub?: string
  readonly label: string
}

export interface RunBest {
  readonly best: number | null
  readonly attempt?: number
}

function Heading({ title, accuracy, line }: { title: string; accuracy: number; line?: string }) {
  const verdict = accuracy === 100 ? 'perfect' : accuracy >= GOOD_RUN ? 'good' : 'practice'
  const { Icon, paint, fill } = VERDICTS[verdict]
  const heading = useRef<HTMLHeadingElement>(null)
  const embedded = useEmbeddedPage()
  useEffect(() => {
    if (!embedded) heading.current?.focus({ preventScroll: true })
  }, [embedded])
  return (
    <div className="flex flex-col items-center gap-2 text-center landscape-phone:flex-row landscape-phone:flex-wrap landscape-phone:justify-center landscape-phone:gap-x-3">
      <span
        aria-hidden
        className={cn(
          'grid size-24 place-items-center rounded-window landscape-phone:size-11 landscape-phone:rounded-card [&_svg]:size-11 landscape-phone:[&_svg]:size-5',
          paint,
        )}
      >
        <Icon strokeWidth={2.4} className={fill} />
      </span>
      <h1
        ref={heading}
        tabIndex={-1}
        className="mt-2 font-sans text-name leading-natural font-semibold tracking-title text-balance outline-none landscape-phone:mt-0"
      >
        {title}
      </h1>
      {line ? <p className="text-muted-foreground tabular-nums">{line}</p> : null}
    </div>
  )
}

function useBestSaid(accuracy: number, { best, attempt }: RunBest): string | null {
  const { t } = useTranslation('account')
  const r = 'profile.history.result'
  const before = best ?? 0
  if (attempt === undefined) {
    if (before === 0) return null
    return accuracy === before ? t(`${r}.newBest`) : t(`${r}.best`, { percent: before })
  }
  if (accuracy > before) return t(`${r}.newBestAt`, { attempt })
  return before > 0
    ? t(`${r}.bestAt`, { percent: before, attempt })
    : t(`${r}.attempt`, { attempt })
}

const NO_RECORD: RunBest = { best: null }

export function RunReport({
  title,
  accuracy,
  line,
  figures,
  record = NO_RECORD,
  actions,
  foot,
  children,
}: {
  title: string
  accuracy: number
  line?: string
  figures: readonly RunFigure[]
  record?: RunBest
  actions?: ReactNode
  foot?: ReactNode
  children?: ReactNode
}) {
  const laptop = useMediaQuery(LAPTOP)
  const said = useBestSaid(accuracy, record)
  const closing =
    said || foot ? (
      <div className="flex flex-col items-center">
        {said ? (
          <p className="text-center text-subhead text-muted-foreground tabular-nums">{said}</p>
        ) : null}
        {foot}
      </div>
    ) : null
  return (
    <div
      className={cn(
        'mx-auto flex w-full flex-col',
        laptop ? 'max-w-190 gap-6 pt-6 pb-12' : 'gap-5 pt-2 pb-screen-footer-8',
      )}
    >
      <Heading title={title} accuracy={accuracy} {...(line ? { line } : {})} />
      <dl
        className={cn(
          'grid narrow-phone:grid-cols-1',
          figures.length === 2 ? 'grid-cols-2' : 'grid-cols-3',
          laptop ? 'gap-4' : 'gap-3 narrow-phone:gap-2',
        )}
      >
        {figures.map((each) => (
          <StatTile key={each.label} {...each} />
        ))}
      </dl>
      {children}
      {laptop ? (
        <div className="mx-auto flex w-full max-w-100 flex-col gap-4">
          {actions}
          {closing}
        </div>
      ) : (
        <>
          {closing}
          {actions ? <ScreenFooter className="pt-3 pb-0">{actions}</ScreenFooter> : null}
        </>
      )}
    </div>
  )
}
