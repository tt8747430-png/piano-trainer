import { Collapsible } from '@base-ui/react/collapsible'
import { ChevronDown, type LucideIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { InfoTip } from './InfoTip'
import { LoadingRows } from './LoadingRows'
import type { RowSize } from './Row'
import { Surface, type RowSurface } from './row-surface'

export interface Fold {
  readonly open: boolean
  toggle(): void
}

export type GroupSurface = 'card' | 'fill' | 'framed' | 'bare' | 'grid' | 'panel' | 'band' | 'chips'

const HEADING = {
  section: 'font-sans text-xl leading-6 font-bold',
  list: 'caps',
  row: 'font-sans text-base font-normal',
} as const

const BODY: Record<GroupSurface, string> = {
  card: 'card flex flex-col overflow-hidden has-focus-visible:overflow-visible rows-hairline',
  fill: 'flex flex-col overflow-hidden rounded-card bg-muted has-focus-visible:overflow-visible rows-line',
  framed: 'flex flex-col gap-3',
  bare: 'flex flex-col gap-3',
  grid: 'grid-cards gap-x-2 card p-2',
  panel: 'card flex flex-col overflow-hidden has-focus-visible:overflow-visible rows-line',
  band: '-mx-3 flex flex-col rows-line',
  chips:
    'flex flex-wrap gap-2 *:relative *:flex *:h-8 *:items-center *:rounded-pill *:bg-muted *:px-3 *:text-subhead *:font-semibold',
}

const ROWS_ON: Record<GroupSurface, RowSurface> = {
  card: 'sheet',
  fill: 'fill',
  framed: 'page',
  bare: 'page',
  grid: 'grid',
  panel: 'panel',
  band: 'band',
  chips: 'page',
}

export function Group({
  title,
  label,
  info,
  level = 'list',
  tag = 'h2',
  action,
  footnote,
  tone,
  surface = 'card',
  list = false,
  loading,
  loadingRows = 3,
  size = 'place',
  fold,
  count,
  mark,
  value,
  icon: Icon,
  setting,
  ruled = false,
  className,
  children,
}: {
  title?: string | undefined
  label?: string | undefined
  info?: ReactNode
  level?: keyof typeof HEADING
  tag?: 'h2' | 'h3' | 'h4'
  action?: ReactNode
  footnote?: ReactNode
  tone?: 'danger'
  surface?: GroupSurface
  list?: boolean
  loading?: string | undefined
  loadingRows?: number
  size?: RowSize
  fold?: Fold | undefined
  count?: number | undefined
  mark?: string | undefined
  value?: string | undefined
  icon?: LucideIcon | undefined
  setting?: string | undefined
  ruled?: boolean
  className?: string
  children?: ReactNode
}) {
  const headingId = useId()
  const Heading = tag
  const inset =
    level === 'list' && surface !== 'bare' && surface !== 'band' && surface !== 'chips' && !fold
  const Body = list ? 'ul' : 'div'
  const body = loading ? (
    <div className="shown-late card overflow-hidden">
      <LoadingRows label={loading} rows={loadingRows} size={size} />
    </div>
  ) : children === undefined ? null : (
    <Body
      role={title || list ? undefined : 'group'}
      aria-label={title ? undefined : label}
      data-slot="group-body"
      className={BODY[surface]}
    >
      <Surface value={ROWS_ON[surface]}>{children}</Surface>
    </Body>
  )
  const extras = (
    <>
      {count === undefined ? null : (
        <span className="font-sans text-base font-normal text-muted-foreground">{count}</span>
      )}
      {mark ? (
        <span className="font-sans text-base font-normal text-muted-foreground">· {mark}</span>
      ) : null}
    </>
  )
  const foot = footnote ? (
    <p data-slot="group-foot" className="px-4 text-sm text-muted-foreground">
      {footnote}
    </p>
  ) : null
  const tip =
    info && title ? (
      <InfoTip name={title} className={action ? undefined : 'ms-auto'}>
        {info}
      </InfoTip>
    ) : null
  const root = cn(
    'flex flex-col',
    level === 'row' ? 'px-4 has-data-panel-open:pb-4' : 'gap-2',
    tone === 'danger' && 'mt-6',
    ruled && 'not-first:border-t has-data-panel-open:pb-6',
    className,
  )
  if (fold && title) {
    const split = Boolean(value || Icon)
    return (
      <Collapsible.Root
        open={fold.open}
        onOpenChange={(open) => {
          if (open !== fold.open) fold.toggle()
        }}
        render={<section aria-labelledby={headingId} data-slot="group" />}
        className={root}
        data-setting={setting}
      >
        <div data-slot="group-head" className="flex items-center gap-2 large-text:flex-wrap">
          <Heading
            id={headingId}
            data-slot="group-heading"
            className={cn('min-w-0 flex-1 large-text:flex-auto', HEADING[level])}
          >
            <Collapsible.Trigger className="group/fold -mx-2 flex min-h-12 w-[calc(100%+--spacing(4))] items-center gap-2 rounded-control px-2 text-start focus-visible:-outline-offset-3">
              {Icon ? <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" /> : null}
              {split ? (
                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 py-2">
                  <span className="max-w-full grow">{title}</span>
                  {extras}
                  {value ? (
                    <span className="max-w-full truncate font-sans text-sm font-normal tracking-normal text-muted-foreground normal-case tabular-nums">
                      {value}
                    </span>
                  ) : null}
                </span>
              ) : (
                <>
                  <span className="min-w-0 large-text:hyphens-long-words large-text:wrap-break-word">
                    {title}
                  </span>
                  {extras}
                </>
              )}
              <ChevronDown
                aria-hidden
                strokeWidth={2.2}
                className="size-4.5 shrink-0 text-foreground/55 transition-transform duration-200 ease-out -rotate-90 group-data-panel-open/fold:rotate-0 motion-reduce:transition-none"
              />
            </Collapsible.Trigger>
          </Heading>
          {tip}
          {action}
        </div>
        <Collapsible.Panel
          keepMounted
          className="flex flex-col gap-3 transition-[opacity,translate] duration-200 ease-out data-ending-style:opacity-0 data-starting-style:-translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none"
        >
          {body}
          {foot}
        </Collapsible.Panel>
      </Collapsible.Root>
    )
  }
  const Root = title ? 'section' : 'div'
  return (
    <Root
      aria-labelledby={title ? headingId : undefined}
      data-slot="group"
      data-tone={tone}
      data-setting={setting}
      className={root}
    >
      {title ? (
        <div
          data-slot="group-head"
          className={cn(
            'flex items-center gap-1 large-text:flex-wrap',
            level === 'section' ? 'min-h-12' : 'min-h-6',
            inset && 'px-4',
          )}
        >
          <Heading id={headingId} data-slot="group-heading" className={HEADING[level]}>
            {title}
            {count === undefined && !mark ? null : <> {extras}</>}
          </Heading>
          {tip}
          {action ? <span className="ms-auto">{action}</span> : null}
        </div>
      ) : null}
      {body}
      {foot}
    </Root>
  )
}
