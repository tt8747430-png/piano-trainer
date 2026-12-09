import { ChevronsLeft, PictureInPicture2, type LucideIcon } from 'lucide-react'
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
          'grid h-8 w-10 place-items-center rounded-thumb transition-colors duration-150 ease-out',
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

export interface PanelFloat {
  readonly floating: boolean
  readonly at: { readonly right: number; readonly top: number }
  onFloat(floating: boolean): void
  onMove(at: { readonly right: number; readonly top: number }): void
}

export const RailPanelFloat = createContext<PanelFloat | null>(null)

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
  const float = use(RailPanelFloat)
  const floating = float?.floating === true
  const drag = (event: PointerEvent<HTMLElement>) => {
    if (!float || !floating || event.button !== 0) return
    if ((event.target as Element).closest('button')) return
    event.preventDefault()
    const x = event.clientX
    const y = event.clientY
    const from = float.at
    followPointer(
      (moved) =>
        float.onMove({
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
  return (
    <section
      role="tabpanel"
      style={{
        ...(width === null ? {} : { width }),
        ...(floating && float
          ? {
              right: float.at.right,
              top: float.at.top,
              maxHeight: `calc(100dvh - ${float.at.top + FLOAT_EDGE * 3}px)`,
            }
          : {}),
      }}
      className={cn(
        'flex min-h-0 w-88 shrink-0 flex-col',
        floating
          ? 'fixed z-30 h-160 overflow-hidden rounded-card bg-card shadow-[0_0_0_1px_var(--color-border),var(--elevation-float)]'
          : 'shadow-[inset_-1px_0_0_var(--color-border)]',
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
        {float ? (
          <button
            type="button"
            aria-pressed={floating}
            aria-label={t(floating ? 'dockPanel' : 'popOutPanel')}
            title={t(floating ? 'dockPanel' : 'popOutPanel')}
            onClick={() => float.onFloat(!floating)}
            className="grid size-11 cursor-pointer place-items-center rounded-pill text-muted-foreground hover:bg-muted"
          >
            <PictureInPicture2 aria-hidden className="size-5" strokeWidth={2} />
          </button>
        ) : null}
        <button
          type="button"
          aria-label={t('foldPanel')}
          title={t('foldPanel')}
          onClick={onFold}
          className="grid size-11 cursor-pointer place-items-center rounded-pill text-muted-foreground hover:bg-muted"
        >
          <ChevronsLeft aria-hidden className="size-5" strokeWidth={2} />
        </button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-3 pb-6">
        {children}
      </div>
    </section>
  )
}
