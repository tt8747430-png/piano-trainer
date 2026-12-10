import {
  ChevronsLeft,
  EllipsisVertical,
  PictureInPicture2,
  Square,
  type LucideIcon,
} from 'lucide-react'
import {
  createContext,
  use,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { cn, followPointer } from '@/shared/lib'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './primitives/dropdown-menu'

export function Rail({
  label,
  children,
  foot,
}: {
  label: string
  children: ReactNode
  foot?: ReactNode
}) {
  const list = useRef<HTMLDivElement>(null)
  const tabs = () => [...(list.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [])]
  useLayoutEffect(() => {
    const all = tabs()
    const stop = all.find((each) => each.getAttribute('aria-selected') === 'true') ?? all[0]
    for (const each of all) each.tabIndex = each === stop ? 0 : -1
  })
  const move = (event: KeyboardEvent) => {
    const all = tabs()
    const at = all.findIndex((each) => each === document.activeElement)
    const to = {
      ArrowDown: (at + 1) % all.length,
      ArrowUp: (at - 1 + all.length) % all.length,
      Home: 0,
      End: all.length - 1,
    }[event.key]
    if (at < 0 || to === undefined) return
    event.preventDefault()
    all[to]?.focus()
  }
  return (
    <nav
      aria-label={label}
      className="flex w-19 shrink-0 flex-col gap-1 py-3 shadow-[inset_-1px_0_0_var(--color-border)]"
    >
      <div
        ref={list}
        role="tablist"
        aria-orientation="vertical"
        aria-label={label}
        onKeyDown={move}
        className="flex flex-col gap-1"
      >
        {children}
      </div>
      <span className="flex-1" />
      {foot}
    </nav>
  )
}

export function RailButton({
  label,
  icon: Icon,
  selected = false,
  tab = true,
  tip,
  onClick,
}: {
  label: string
  icon: LucideIcon
  selected?: boolean
  tab?: boolean
  tip?: string
  onClick(): void
}) {
  return (
    <button
      type="button"
      {...(tab ? { role: 'tab', 'aria-selected': selected } : {})}
      title={tip}
      onClick={onClick}
      className="flex min-h-16 w-19 cursor-pointer flex-col items-center gap-1 rounded-control py-1.5 text-foreground focus-visible:-outline-offset-3"
    >
      <span
        className={cn(
          'grid h-8 w-10 place-items-center rounded-thumb transition-colors duration-150 hover:duration-0 ease-out',
          selected ? 'bg-rail-chosen' : 'hover:bg-muted',
        )}
      >
        <Icon aria-hidden className="size-5.5" strokeWidth={2} />
      </span>
      <span className={cn('text-xs/[1.2]', selected ? 'font-semibold' : 'font-medium')}>
        {label}
      </span>
    </button>
  )
}

export const RailPanelWidth = createContext<number | null>(null)

export const PANEL_MODES = ['left', 'right', 'bottom', 'float', 'max'] as const

export type PanelMode = (typeof PANEL_MODES)[number]

export interface PanelWindow {
  readonly mode: PanelMode
  readonly at: { readonly right: number; readonly top: number }
  readonly height: number
  onMode(mode: PanelMode): void
  onSize(size: { readonly width: number; readonly height: number }): void
  onMove(at: { readonly right: number; readonly top: number }): void
}

export const RailPanelWindow = createContext<PanelWindow | null>(null)

const MODE_LABEL = {
  left: 'dockLeft',
  right: 'dockRight',
  bottom: 'dockBottom',
  float: 'floatPanel',
  max: 'maximisePanel',
} as const

const PANEL_PLACE = {
  left: 'shadow-[inset_-1px_0_0_var(--color-border)]',
  right: 'order-3 shadow-[inset_1px_0_0_var(--color-border)]',
  bottom:
    'absolute inset-x-0 bottom-0 left-19 z-30 h-90 bg-card shadow-[0_-1px_0_var(--color-border),var(--elevation-float)]',
  max: 'absolute inset-y-0 right-0 left-19 z-30 bg-card',
  float:
    'fixed z-30 overflow-hidden rounded-card bg-card shadow-[0_0_0_1px_var(--color-border),var(--elevation-float)]',
} as const

const PANEL_BODY = {
  left: 'flex flex-col gap-4 overflow-y-auto',
  right: 'flex flex-col gap-4 overflow-y-auto',
  float: 'flex flex-col gap-4 overflow-y-auto',
  max: 'block columns-[340px] gap-x-8 overflow-y-auto [&>div]:contents [&_fieldset]:contents [&_section]:mb-4 [&_section]:break-inside-avoid',
  bottom:
    'block columns-[340px] gap-x-8 overflow-x-auto overflow-y-hidden [column-fill:auto] [&>div]:contents [&_fieldset]:contents [&_section]:mb-4 [&_section]:break-inside-avoid',
} as const

const HEAD_BUTTON =
  'grid size-11 cursor-pointer place-items-center rounded-pill text-muted-foreground hover:bg-muted'

function PanelModes({ win, onFold }: { win: PanelWindow; onFold(): void }) {
  const { t } = useTranslation('common')
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={t('viewMode')} title={t('viewMode')} className={HEAD_BUTTON}>
        <EllipsisVertical aria-hidden className="size-5" strokeWidth={1.75} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuRadioGroup
          value={win.mode}
          onValueChange={(next: PanelMode) => win.onMode(next)}
        >
          {PANEL_MODES.map((each) => (
            <DropdownMenuRadioItem key={each} value={each} closeOnClick className="min-h-11">
              {t(MODE_LABEL[each])}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="min-h-11" onClick={onFold}>
          {t('hidePanel')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const FLOAT_EDGE = 8

export function RailPanel({
  title,
  back,
  acts,
  onFold,
  children,
}: {
  title: ReactNode
  back?: ReactNode
  acts?: ReactNode
  onFold(): void
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  const width = use(RailPanelWidth)
  const win = use(RailPanelWindow)
  const mode = win?.mode ?? 'left'
  const floating = mode === 'float'
  const side = mode === 'left' || mode === 'right'
  const drag = (event: PointerEvent<HTMLElement>) => {
    if (!win || !floating || event.button !== 0) return
    if ((event.target as Element).closest('button')) return
    event.preventDefault()
    const x = event.clientX
    const y = event.clientY
    const from = win.at
    followPointer(
      (moved) =>
        win.onMove({
          right: Math.max(
            FLOAT_EDGE,
            Math.min(window.innerWidth - 120, from.right - (moved.clientX - x)),
          ),
          top: Math.max(
            FLOAT_EDGE,
            Math.min(window.innerHeight - 64, from.top + (moved.clientY - y)),
          ),
        }),
      () => undefined,
    )
  }
  const resize =
    (sides: { readonly left: boolean; readonly bottom: boolean }) =>
    (event: PointerEvent<HTMLElement>) => {
      if (!win || event.button !== 0) return
      event.preventDefault()
      const panel = event.currentTarget.parentElement?.getBoundingClientRect()
      if (!panel) return
      const x = event.clientX
      const y = event.clientY
      followPointer(
        (moved) =>
          win.onSize({
            width: sides.left ? panel.width - (moved.clientX - x) : panel.width,
            height: sides.bottom ? panel.height + (moved.clientY - y) : panel.height,
          }),
        () => undefined,
      )
    }
  return (
    <section
      role="tabpanel"
      style={{
        ...(width === null || !(side || floating) ? {} : { width }),
        ...(floating && win
          ? {
              right: win.at.right,
              top: win.at.top,
              height: win.height,
              maxHeight: `calc(100dvh - ${win.at.top + FLOAT_EDGE * 3}px)`,
            }
          : {}),
      }}
      data-mode={mode}
      className={cn(
        'flex min-h-0 shrink-0 flex-col',
        side || floating ? 'w-88' : null,
        PANEL_PLACE[mode],
      )}
    >
      <header
        onPointerDown={drag}
        className={cn(
          'flex h-16 shrink-0 items-center gap-2 pr-2 shadow-[inset_0_-1px_0_var(--color-border)]',
          back ? 'pl-2' : 'pl-4',
          floating && 'cursor-grab touch-none active:cursor-grabbing',
        )}
      >
        {back}
        <h2 className="flex-1 truncate font-sans text-lg/5 font-semibold">{title}</h2>
        {acts}
        {win ? (
          <>
            <button
              type="button"
              aria-pressed={floating}
              aria-label={t(floating ? 'dockPanel' : 'popOutPanel')}
              title={t(floating ? 'dockPanel' : 'popOutPanel')}
              onClick={() => win.onMode(floating ? 'left' : 'float')}
              className={HEAD_BUTTON}
            >
              <PictureInPicture2 aria-hidden className="size-5" strokeWidth={2} />
            </button>
            {floating ? (
              <button
                type="button"
                aria-label={t('maximisePanel')}
                title={t('maximisePanel')}
                onClick={() => win.onMode('max')}
                className={HEAD_BUTTON}
              >
                <Square aria-hidden className="size-4.5" strokeWidth={1.75} />
              </button>
            ) : null}
            <PanelModes win={win} onFold={onFold} />
          </>
        ) : null}
        <button
          type="button"
          aria-label={t('foldPanel')}
          title={t('foldPanel')}
          onClick={onFold}
          className={HEAD_BUTTON}
        >
          <ChevronsLeft aria-hidden className="size-5" strokeWidth={2} />
        </button>
      </header>
      <div className={cn('min-h-0 flex-1 px-4 pt-3 pb-6', PANEL_BODY[mode])}>{children}</div>
      {floating ? (
        <>
          <span
            aria-hidden
            onPointerDown={resize({ left: true, bottom: false })}
            className="absolute inset-y-0 left-0 w-2 cursor-ew-resize touch-none"
          />
          <span
            aria-hidden
            onPointerDown={resize({ left: false, bottom: true })}
            className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize touch-none"
          />
          <span
            aria-hidden
            onPointerDown={resize({ left: true, bottom: true })}
            className="absolute bottom-0 left-0 size-4 cursor-nesw-resize touch-none"
          />
        </>
      ) : null}
    </section>
  )
}
