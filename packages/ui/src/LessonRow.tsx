import { useRender } from '@base-ui/react/use-render'
import { Check, Book } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { unbroken } from './lib/unbroken'
import { OpensPageChevron } from './OpensPageChevron'
import { UpNextBadge } from './UpNextBadge'
import { PAINT } from './paint'
import { ProgressRing } from './ProgressRing'

export function LessonRow({
  render,
  mark,
  square = false,
  done,
  share,
  current = false,
  title,
  said,
  detail,
  opens = true,
}: {
  render: ReactElement
  mark?: ReactNode
  square?: boolean
  done: boolean
  share: number
  current?: boolean
  title: string
  said?: string | undefined
  detail?: string | undefined
  opens?: boolean
}) {
  const { t } = useTranslation(['learn', 'common'])
  const named = said ? t('common:labelled', { label: said, value: title }) : title
  const spoken = done
    ? t('learnedSaid', { what: named })
    : share > 0
      ? t('readSaid', { what: named, percent: Math.round(share * 100) })
      : named
  const face = (
    <>
      <ProgressRing share={done || current ? 0 : share} className={PAINT.grass.ink}>
        <span
          aria-hidden
          className={cn(
            'relative z-1 grid size-11 shrink-0 place-items-center font-sans text-subhead font-bold [&_svg]:size-5',
            square ? 'rounded-inner' : 'rounded-full',
            done
              ? cn(PAINT.grass.fill, PAINT.grass.ink)
              : current
                ? 'bg-card text-foreground ring-[2.5px] ring-primary'
                : 'bg-card text-muted-foreground ring-1 ring-border',
          )}
        >
          {done ? (
            <Check strokeWidth={2.6} />
          ) : current && !square ? (
            <Book />
          ) : square ? (
            mark
          ) : (
            <span className="size-2 shrink-0 rounded-full bg-border" />
          )}
        </span>
      </ProgressRing>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 lg:flex-initial">
        <span
          className={cn(
            'text-base/snug text-pretty hyphens-long-words wrap-break-word',
            current ? 'font-bold' : 'font-semibold',
          )}
        >
          <span className="sr-only">{spoken}</span>
          <span aria-hidden>{unbroken(title)}</span>
        </span>
        {detail || current ? (
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            {detail}
            {current ? <UpNextBadge /> : null}
          </span>
        ) : null}
      </span>
      {opens ? (
        <span className="lg:hidden">
          <OpensPageChevron />
        </span>
      ) : null}
    </>
  )
  return useRender({
    render,
    props: {
      'aria-current': current ? 'step' : undefined,
      className:
        'group relative flex min-h-17 items-center gap-4 py-2 pr-2 transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted focus-visible:-outline-offset-3',
      children: face,
    },
  })
}

export function LessonPath({ across, children }: { across: 3 | 4; children: ReactNode }) {
  return (
    <ol
      className={cn(
        'flex flex-col lg:grid',
        across === 3
          ? 'lg:grid-cols-[repeat(auto-fill,minmax(max(19rem,calc((100%-4rem)/3)),1fr))] lg:gap-x-8'
          : 'lg:grid-cols-[repeat(auto-fill,minmax(max(19rem,calc((100%-4.5rem)/4)),1fr))] lg:gap-x-6',
      )}
    >
      {children}
    </ol>
  )
}

export function LessonPathStep({
  reached,
  passed,
  first,
  last,
  children,
}: {
  reached: boolean
  passed: boolean
  first: boolean
  last: boolean
  children: ReactNode
}) {
  return (
    <li
      className={cn(
        'relative min-w-0 before:absolute before:top-0 before:start-5.25 before:h-1/2 before:w-0.5 after:absolute after:start-5.25 after:top-1/2 after:h-1/2 after:w-0.5 lg:before:hidden lg:after:hidden',
        first ? 'before:hidden' : reached ? 'before:bg-tint-green-solid' : 'before:bg-border',
        last ? 'after:hidden' : passed ? 'after:bg-tint-green-solid' : 'after:bg-border',
      )}
    >
      {children}
    </li>
  )
}
