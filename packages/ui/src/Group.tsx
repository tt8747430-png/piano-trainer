import { Collapsible } from '@base-ui/react/collapsible'
import { use, useId, type ReactElement, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { Button } from './Button'
import { cn } from './lib/cn'
import { closestOf, elementIn, elementsIn } from './lib/elements'
import { unbrokenWords } from './lib/unbroken'
import { Chevron, FoldChevron } from './Chevron'
import { InfoTip } from './InfoTip'
import { LoadingRows } from './LoadingRows'
import { GroundContext, Surface, type GroundKind, type RowSurface } from './row-surface'

export interface Fold {
  readonly open: boolean
  toggle(): void
}

type GroupSurface = 'card' | 'bare' | 'panel' | 'band' | 'columns'

const ON_GROUND: Record<GroundKind, GroupSurface> = {
  page: 'card',
  panel: 'panel',
  popover: 'band',
}

type GroupAction =
  | { readonly label: string; readonly onClick: () => void; readonly render?: undefined }
  | { readonly label: string; readonly render: ReactElement; readonly onClick?: undefined }

const HEADING = {
  page: 'text-2xl large-text:text-[min(var(--text-2xl),10vw)]/tight font-semibold tracking-title',
  subject: 'subject-title',
  section: 'section-title',
  part: 'text-base font-semibold',
  list: 'section-label text-pretty',
  row: 'text-base font-normal',
} as const

const ROOT: Record<keyof typeof HEADING, string> = {
  page: 'scroll-mt-4 gap-6 border-t border-border px-4 py-8 outline-none lg:px-12 lg:py-12',
  subject: 'gap-4',
  section: 'gap-2',
  part: 'gap-1',
  list: 'gap-2',
  row: 'px-4 has-data-panel-open:pb-4',
}

const ON_A_CARD =
  'card flex flex-col overflow-clip has-focus-visible:overflow-visible rows-line rows-corners [--line-inset:--spacing(4)]'

const BODY: Record<GroupSurface, string> = {
  card: ON_A_CARD,
  bare: 'flex flex-col gap-3',
  panel: cn(ON_A_CARD, '[--line-inset:--spacing(3)]'),
  band: '-mx-3 flex flex-col gap-1',
  columns:
    'flex flex-col max-sm:card max-sm:overflow-hidden max-sm:rows-line max-sm:rows-corners max-sm:[--line-inset:--spacing(4)] sm:grid sm:grid-cols-[repeat(auto-fill,minmax(max(15rem,calc((100%-4.5rem)/4),var(--in-pairs,0px)),1fr))] sm:gap-x-6 sm:has-[>:nth-child(4):last-child]:[--in-pairs:var(--lined-up,min(calc((100%-1.5rem)/2),calc((64.5rem-100%)*999)))]',
}

const ROWS_ON: Record<GroupSurface, RowSurface> = {
  card: 'card',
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

type GroupHead =
  | { title?: undefined; info?: undefined; fold?: undefined; value?: undefined }
  | ({ title: ReactNode; info?: ReactNode } & (
      | { fold?: undefined; value?: undefined }
      | { fold: Fold | undefined; value?: string | undefined }
    ))

function showRest(button: HTMLElement, show: () => void) {
  const group = closestOf(button, '[data-slot="group"]', HTMLElement)
  const before = new Set(group ? elementsIn(group, 'li', HTMLElement) : [])
  flushSync(show)
  const added = group && elementsIn(group, 'li', HTMLElement).find((each) => !before.has(each))
  if (added) elementIn(added, 'a, button', HTMLElement)?.focus({ preventScroll: true })
}

export function Group({
  id,
  title,
  label,
  info,
  level = 'list',
  tag = 'h2',
  action: given,
  more,
  footnote,
  surface: asked,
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
  id?: string
  label?: string | undefined
  level?: keyof typeof HEADING
  tag?: 'h2' | 'h3' | 'h4'
  action?: ReactNode | GroupAction
  more?: { readonly label: string; readonly onClick: () => void } | undefined
  footnote?: ReactNode
  surface?: 'bare' | 'columns' | undefined
  list?: boolean
  loading?: string | undefined
  loadingRows?: number
  count?: number | string | undefined
  setting?: string | undefined
  className?: string
  children?: ReactNode
} & GroupHead) {
  const headingId = useId()
  const heading = unbrokenWords(title)
  const action = isAction(given) ? <HeadAction {...given} /> : given
  const ground = use(GroundContext)
  const surface = asked ?? (level === 'page' ? 'bare' : ON_GROUND[ground])
  const Heading = tag
  const Body = list ? 'ul' : 'div'
  const body = loading ? (
    <div data-slot="group-body" className={cn('shown-late', BODY[surface])}>
      <LoadingRows label={loading} rows={loadingRows} />
    </div>
  ) : children === undefined ? null : (
    <Body
      role={title || list ? undefined : 'group'}
      aria-label={title ? undefined : label}
      data-slot="group-body"
      className={cn(BODY[surface], level === 'page' && 'gap-6')}
    >
      <Surface value={ROWS_ON[surface]}>{children}</Surface>
    </Body>
  )
  const extras =
    count === undefined ? null : (
      <span className="text-base font-normal text-muted-foreground">{count}</span>
    )
  const foot = footnote ? (
    <p data-slot="group-foot" className="max-w-reading text-sm text-pretty text-muted-foreground">
      {footnote}
    </p>
  ) : null
  const rest = more ? (
    <Button
      tone="link"
      className="self-start tabular-nums"
      onClick={(event) => showRest(event.currentTarget, more.onClick)}
    >
      {more.label}
      <Chevron opens="down" />
    </Button>
  ) : null
  const tip = info ? (
    <InfoTip
      {...(level === 'subject' ? { beside: 'title' as const, className: 'ms-2' } : {})}
      name={typeof title === 'string' ? title : (label ?? '')}
    >
      {info}
    </InfoTip>
  ) : null
  const root = cn('flex flex-col', ROOT[level], level === 'row' && !fold && 'gap-2', className)
  if (fold) {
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
            <Collapsible.Trigger className="group/fold flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-control text-start focus-visible:-outline-offset-3">
              {value ? (
                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 py-2">
                  <span className="max-w-full grow">{heading}</span>
                  {extras}
                  <span className="max-w-full truncate text-sm font-normal tracking-normal text-muted-foreground normal-case tabular-nums">
                    {value}
                  </span>
                </span>
              ) : (
                <>
                  <span
                    className={cn(
                      'min-w-0 large-text:hyphens-long-words large-text:wrap-break-word',
                      level === 'list' && 'flex-1',
                    )}
                  >
                    {heading}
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
          className="flex flex-col gap-3 transition-[opacity,translate] duration-quick ease-out data-ending-style:transition-none data-starting-style:-translate-y-1 data-starting-style:opacity-0"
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
      id={id}
      tabIndex={id === undefined ? undefined : -1}
      aria-labelledby={title ? headingId : undefined}
      data-slot="group"
      data-setting={setting}
      className={root}
    >
      {title ? (
        <div
          data-slot="group-head"
          className={cn(
            'flex items-center gap-1 large-text:flex-wrap',
            level === 'section' ? 'min-h-12' : 'min-h-6',
          )}
        >
          <Heading
            id={headingId}
            data-slot="group-heading"
            className={cn(HEADING[level], !tip && 'large-text:grow')}
          >
            {heading}
            {count === undefined ? null : <> {extras}</>}
          </Heading>
          {tip}
          {action ? (
            <span
              className={cn('ms-auto shrink-0 ps-2', !tip && 'large-text:ms-0 large-text:ps-0')}
            >
              {action}
            </span>
          ) : null}
        </div>
      ) : null}
      {body}
      {rest}
      {foot}
    </Root>
  )
}
