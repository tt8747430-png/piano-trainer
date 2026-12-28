import { useRender } from '@base-ui/react/use-render'
import { Check } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { unbroken } from './lib/unbroken'
import { OpensPageChevron } from './OpensPageChevron'
import { Badge } from './Badge'
import { PAINT } from './paint'
import { NoteProgress } from './NoteProgress'

const MOST_BEFORE_LEARNED = 0.9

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
      {square ? (
        <span
          aria-hidden
          className={cn(
            'relative z-1 grid size-11 shrink-0 place-items-center rounded-control text-ink picture-edge [&_svg]:size-5',
            done ? PAINT.grass.full : PAINT.lilac.full,
            current && 'ring-[2.5px] ring-primary ring-offset-2 ring-offset-background',
          )}
        >
          {done ? <Check strokeWidth={2.6} /> : mark}
        </span>
      ) : (
        <span className="relative z-1 flex shrink-0">
          <NoteProgress share={done ? 1 : Math.min(share, MOST_BEFORE_LEARNED)} current={current} />
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1 lg:flex-initial">
        <span className="text-base/snug font-semibold text-pretty hyphens-long-words wrap-break-word">
          <span className="sr-only">{spoken}</span>
          <span aria-hidden>{unbroken(title)}</span>
        </span>
        {detail || current ? (
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            {detail}
            {current ? <Badge tone="next" /> : null}
          </span>
        ) : null}
      </span>
      <span className="lg:hidden">
        <OpensPageChevron />
      </span>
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
