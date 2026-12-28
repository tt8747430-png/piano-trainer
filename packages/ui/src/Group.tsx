import { Collapsible } from '@base-ui/react/collapsible'
import { ChevronRight } from 'lucide-react'
import { useId, type ReactElement, type ReactNode } from 'react'
import { Button } from './Button'
import { cn } from './lib/cn'
import { LAPTOP, useMediaQuery } from './lib/use-media-query'
import { FoldChevron } from './FoldChevron'
import { InfoTip } from './InfoTip'
import { LoadingRows } from './LoadingRows'
import { Surface, type RowSurface } from './row-surface'

export interface Fold {
  readonly open: boolean
  toggle(): void
}

export type GroupSurface = 'card' | 'fill' | 'bare' | 'panel' | 'band' | 'columns'

export type GroupAction =
  | { readonly label: string; readonly onClick: () => void; readonly render?: undefined }
  | { readonly label: string; readonly render: ReactElement; readonly onClick?: undefined }

const HEADING = {
  section: 'font-sans text-xl leading-6 font-semibold',
  list: 'section-label',
  row: 'font-sans text-base font-normal',
} as const

const BODY: Record<GroupSurface, string> = {
  card: 'card flex flex-col overflow-hidden has-focus-visible:overflow-visible rows-hairline',
  fill: 'flex flex-col overflow-hidden rounded-card bg-muted has-focus-visible:overflow-visible rows-line',
  bare: 'flex flex-col gap-3',
  panel: 'card flex flex-col overflow-hidden has-focus-visible:overflow-visible rows-line',
  band: '-mx-3 flex flex-col rows-line',
  columns:
    'flex flex-col max-lg:card max-lg:overflow-hidden max-lg:rows-hairline lg:grid lg:grid-cols-[repeat(auto-fill,minmax(max(19rem,calc((100%-4.5rem)/4)),1fr))] lg:gap-x-6',
}

const ROWS_ON: Record<GroupSurface, RowSurface> = {
  card: 'card',
  fill: 'fill',
  bare: 'page',
  panel: 'panel',
  band: 'band',
  columns: 'columns',
}

const isAction = (action: ReactNode | GroupAction): action is GroupAction =>
  typeof action === 'object' && action !== null && 'label' in action

function HeadAction({ label, onClick, render }: GroupAction) {
  const look = { tone: 'link', className: '-my-2.5 -me-1 min-w-11 justify-end px-1' } as const
  return render ? (
    <Button {...look} render={render}>
      {label}
    </Button>
  ) : (
    <Button {...look} onClick={onClick}>
      {label}
    </Button>
  )
}

export function Group({
  title,
  label,
  info,
  level = 'list',
  tag = 'h2',
  action: given,
  more,
  footnote,
  tone,
  surface: asked = 'card',
  list = false,
  loading,
  loadingRows = 3,
  fold,
  count,
  value,
  setting,
  className,
  children,
}: {
  title?: ReactNode
  label?: string | undefined
  info?: ReactNode
  level?: keyof typeof HEADING
  tag?: 'h2' | 'h3' | 'h4'
  action?: ReactNode | GroupAction
  more?: { readonly label: string; readonly onClick: () => void } | undefined
  footnote?: ReactNode
  tone?: 'destructive'
  surface?: GroupSurface
  list?: boolean
  loading?: string | undefined
  loadingRows?: number
  fold?: Fold | undefined
  count?: number | string | undefined
  value?: string | undefined
  setting?: string | undefined
  className?: string
  children?: ReactNode
}) {
  const headingId = useId()
  const action = isAction(given) ? <HeadAction {...given} /> : given
  const laptop = useMediaQuery(LAPTOP)
  const surface = asked === 'panel' && !laptop ? 'card' : asked
  const Heading = tag
  const inset = level === 'list' && surface !== 'bare' && surface !== 'band' && !fold
  const Body = list ? 'ul' : 'div'
  const body = loading ? (
    <div className="shown-late card overflow-hidden">
      <LoadingRows label={loading} rows={loadingRows} />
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
  const extras =
    count === undefined ? null : (
      <span className="font-sans text-base font-normal text-muted-foreground">{count}</span>
    )
  const foot = footnote ? (
    <p data-slot="group-foot" className="px-4 text-sm text-muted-foreground">
      {footnote}
    </p>
  ) : null
  const rest = more ? (
    <Button tone="link" className="self-start px-1 tabular-nums" onClick={more.onClick}>
      {more.label}
      <ChevronRight aria-hidden />
    </Button>
  ) : null
  const tip =
    info && title ? (
      <InfoTip
        name={typeof title === 'string' ? title : (label ?? '')}
        className={action ? undefined : 'ms-auto'}
      >
        {info}
      </InfoTip>
    ) : null
  const root = cn(
    'flex flex-col',
    level === 'row' ? 'px-4 has-data-panel-open:pb-4' : 'gap-2',
    tone === 'destructive' && 'mt-6',
    className,
  )
  if (fold && title) {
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
              {value ? (
                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 py-2">
                  <span className="max-w-full grow">{title}</span>
                  {extras}
                  <span className="max-w-full truncate font-sans text-sm font-normal tracking-normal text-muted-foreground normal-case tabular-nums">
                    {value}
                  </span>
                </span>
              ) : (
                <>
                  <span className="min-w-0 large-text:hyphens-long-words large-text:wrap-break-word">
                    {title}
                  </span>
                  {extras}
                </>
              )}
              <FoldChevron />
            </Collapsible.Trigger>
          </Heading>
          {tip}
          {action}
        </div>
        <Collapsible.Panel
          keepMounted
          className="flex flex-col gap-3 transition-[opacity,translate] duration-quick ease-out data-ending-style:transition-none data-starting-style:-translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none"
        >
          {body}
          {rest}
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
            {count === undefined ? null : <> {extras}</>}
          </Heading>
          {tip}
          {action ? <span className="ms-auto">{action}</span> : null}
        </div>
      ) : null}
      {body}
      {rest}
      {foot}
    </Root>
  )
}
