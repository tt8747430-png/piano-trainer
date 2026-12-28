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
  detail,
}: {
  render: ReactElement
  mark?: ReactNode
  square?: boolean
  done: boolean
  share: number
  current?: boolean
  title: string
  detail?: string | undefined
}) {
  const { t } = useTranslation('learn')
  const spoken = done
    ? t('learnedSaid', { what: title })
    : share > 0
      ? t('readSaid', { what: title, percent: Math.round(share * 100) })
      : title
  const face = (
    <>
      {square ? (
        <span
          aria-hidden
          className={cn(
            'grid size-11 shrink-0 place-items-center rounded-control text-ink picture-edge [&_svg]:size-5',
            done ? PAINT.grass.full : PAINT.lilac.full,
            current && 'outline-[2.5px] outline-offset-2 outline-primary',
          )}
        >
          {done ? <Check strokeWidth={2.6} /> : mark}
        </span>
      ) : (
        <NoteProgress share={done ? 1 : Math.min(share, MOST_BEFORE_LEARNED)} current={current} />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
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
      <span className="lg:group-data-[across=4]/path:hidden">
        <OpensPageChevron />
      </span>
    </>
  )
  return useRender({
    render,
    props: {
      'aria-current': current ? 'step' : undefined,
      className:
        'group relative flex min-h-17 items-center gap-3 rounded-control px-3 py-2 transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted active:bg-muted-strong focus-visible:-outline-offset-3',
      children: face,
    },
  })
}

export function LessonPath({ across, children }: { across: 1 | 4; children: ReactNode }) {
  return (
    <ol
      data-across={across}
      className={cn(
        'group/path flex flex-col',
        across === 1
          ? 'p-1'
          : '-mx-3 lg:grid lg:grid-cols-[repeat(auto-fill,minmax(max(19rem,25%),1fr))]',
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
        'relative min-w-0 before:pointer-events-none before:absolute before:top-0 before:start-8.25 before:z-1 before:h-[calc(50%-1.375rem)] before:w-0.5 after:pointer-events-none after:absolute after:start-8.25 after:bottom-0 after:z-1 after:h-[calc(50%-1.375rem)] after:w-0.5 lg:group-data-[across=4]/path:before:hidden lg:group-data-[across=4]/path:after:hidden',
        first ? 'before:hidden' : reached ? 'before:bg-tint-green-solid' : 'before:bg-border',
        last ? 'after:hidden' : passed ? 'after:bg-tint-green-solid' : 'after:bg-border',
      )}
    >
      {children}
    </li>
  )
}
