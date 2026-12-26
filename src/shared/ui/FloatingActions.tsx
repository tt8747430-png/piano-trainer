import { Ellipsis, Play, Square, type LucideIcon } from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { cn, LAPTOP, useMediaQuery, useRootSize } from '@/shared/lib'
import { ButtonLink } from './ButtonLink'
import { FloatingContext } from './floating-context'
import { KindTile } from './KindTile'
import { Button } from './primitives/button'
import { useClearsToast } from './use-clears-toast'

const filled = (Icon: LucideIcon) => (Icon === Play || Icon === Square ? 'fill-current' : undefined)

const ALIGN = 'flex-row items-center aside:flex-col'
const DIAL_ALIGN = 'right-0 origin-bottom-right aside:right-full aside:mr-3 aside:origin-top-right'
const DIAL_SIDEWAYS =
  'landscape-phone:right-full landscape-phone:bottom-0 landscape-phone:mr-3 landscape-phone:mb-0'
const DIAL_ASIDE = 'aside:top-0 aside:bottom-auto aside:mb-0'
const FLOATING_GAP_PX = 12
const room = (px: number) => `${px ? px + FLOATING_GAP_PX : 0}px`

const ROOM = { block: '--floating-block', inline: '--floating-inline', write: room }

const CONTROLS =
  'a,button,input,select,textarea,label,summary,[role=button],[role=link],[role=radio],[role=switch],[role=slider],[role=tab],[role=option],[role=checkbox],[role=menuitem],[role=combobox],[role=listbox],[role=toolbar],[role=dialog],[tabindex]:not([tabindex="-1"]),[contenteditable],[data-slot=docked],[data-slot=pinned]'

export function FloatingHost({ screen, children }: { screen: string; children: ReactNode }) {
  const [column, setColumn] = useState<HTMLElement | null>(null)
  const [bar, setBar] = useState<HTMLElement | null>(null)
  const placeBar = useCallback((placed: HTMLElement | null) => {
    if (!placed) return undefined
    setBar(placed)
    return () => setBar((was) => (was === placed ? null : was))
  }, [])
  const floating = useMemo(() => ({ column, bar, placeBar }), [column, bar, placeBar])
  const [hidden, setHidden] = useState(false)
  const [shownScreen, setShownScreen] = useState(screen)
  if (shownScreen !== screen) {
    setShownScreen(screen)
    setHidden(false)
  }
  useEffect(() => {
    const tap = (event: MouseEvent) => {
      if (
        !(event instanceof PointerEvent) ||
        (event.pointerType !== 'touch' && event.pointerType !== 'pen')
      )
        return
      const target = event.target
      if (!(target instanceof Element) || !target.closest('main') || target.closest(CONTROLS))
        return
      if (window.getSelection()?.toString()) return
      setHidden((was) => !was)
    }
    document.addEventListener('click', tap)
    return () => document.removeEventListener('click', tap)
  }, [])
  useRootSize(column, ROOM)
  return (
    <FloatingContext.Provider value={floating}>
      {children}
      <div
        data-slot="floating-host"
        data-hidden={hidden || undefined}
        className={cn(
          'pointer-events-none fixed inset-x-0 bottom-nav-bar z-dock has-[.dial-card]:z-layer mb-(--floating-gap) aside:bottom-docked flex px-gutter transition-[translate,opacity] duration-quick ease-out print:hidden data-hidden:translate-y-4 data-hidden:opacity-0 motion-reduce:transition-none landscape-phone:pr-gutter-safe lg:right-side-panel lg:left-sidebar lg:mb-8 lg:px-4 lg:group-data-[sidebar=collapsed]/main:left-sidebar-collapsed lg:group-data-[sidebar=focus]/main:left-0',
          'justify-end',
        )}
      >
        <div
          ref={setColumn}
          data-slot="floating-actions"
          inert={hidden}
          className={cn(
            'vt-floating flex w-full justify-end gap-3 aside:w-auto',
            !hidden && '[&>*>*]:pointer-events-auto',
            ALIGN,
          )}
        />
      </div>
    </FloatingContext.Provider>
  )
}

export function FloatingActions({
  last = false,
  floats = false,
  className,
  children,
}: {
  last?: boolean
  floats?: boolean
  className?: string
  children: ReactNode
}) {
  const { column, bar } = useContext(FloatingContext)
  const laptop = useMediaQuery(LAPTOP)
  const place = laptop && !floats && bar ? bar : column
  if (!place) return null
  return createPortal(
    <div
      className={cn(
        'flex w-full justify-end gap-3 aside:w-auto in-bar:w-auto in-bar:flex-row in-bar:gap-2',
        ALIGN,
        last && 'order-last',
        className,
      )}
    >
      {children}
    </div>,
    place,
  )
}

const PRESS =
  'transition-[scale,box-shadow,background-color,filter] duration-quick ease-out active:scale-96'
const IN_BAR =
  'in-bar:h-11 in-bar:w-auto in-bar:gap-2 in-bar:px-4 in-bar:text-base in-bar:shadow-none in-bar:active:scale-100 in-bar:[&_svg:not([class*=size-])]:size-5'
const FAB = `size-14 rounded-pill elevation-float [&_svg:not([class*=size-])]:size-6 ${PRESS} ${IN_BAR}`
const FAB_EXTENDED = `${IN_BAR} h-14 gap-2 rounded-pill px-5 pl-4 large-text:text-[5.5vw] elevation-float [&_svg:not([class*=size-])]:size-6 ${PRESS}`
const MINI_FAB = `size-12 rounded-pill border-border bg-raised elevation-float hover:bg-muted [&_svg:not([class*=size-])]:size-5 ${PRESS}`

export function Fab({
  label,
  icon: Icon,
  extended = false,
  className,
  ...props
}: { label: string; icon: LucideIcon; extended?: boolean } & Omit<
  ComponentProps<typeof Button>,
  'children' | 'size' | 'aria-label'
>) {
  if (extended)
    return (
      <Button size="lg" className={cn(FAB_EXTENDED, className)} {...props}>
        <Icon data-icon="inline-start" aria-hidden className={filled(Icon)} />
        {label}
      </Button>
    )
  return (
    <Button size="icon" aria-label={label} title={label} className={cn(FAB, className)} {...props}>
      <Icon aria-hidden className={filled(Icon)} />
      <span aria-hidden className="hidden in-bar:inline">
        {label}
      </span>
    </Button>
  )
}

export function FabLink({
  label,
  icon: Icon,
  extended = false,
  className,
  ...props
}: { label: string; icon: LucideIcon; extended?: boolean } & Omit<
  ComponentProps<typeof ButtonLink>,
  'children' | 'size' | 'aria-label'
>) {
  if (extended)
    return (
      <ButtonLink size="lg" className={cn(FAB_EXTENDED, className)} {...props}>
        <Icon data-icon="inline-start" aria-hidden className={filled(Icon)} />
        {label}
      </ButtonLink>
    )
  return (
    <ButtonLink
      size="icon"
      aria-label={label}
      title={label}
      className={cn(FAB, className)}
      {...props}
    >
      <Icon aria-hidden className={filled(Icon)} />
      <span aria-hidden className="hidden in-bar:inline">
        {label}
      </span>
    </ButtonLink>
  )
}

const CloseDial = createContext<() => void>(() => {})

const DIAL_OUT_MS = 120

export function SpeedDial({
  label,
  icon: Icon = Ellipsis,
  main = false,
  quiet = false,
  children,
}: {
  label?: string
  icon?: LucideIcon
  main?: boolean
  quiet?: boolean
  children: ReactNode
}) {
  const { t } = useTranslation('common')
  const [shown, setShown] = useState<'open' | 'closing' | 'closed'>('closed')
  const open = shown === 'open'
  useClearsToast(open)
  const close = () => setShown((was) => (was === 'open' ? 'closing' : was))
  useEffect(() => {
    if (shown !== 'closing') return
    const done = setTimeout(() => setShown('closed'), DIAL_OUT_MS)
    return () => clearTimeout(done)
  }, [shown])
  const id = useId()
  const name = label ?? t('moreActions')
  return (
    <CloseDial.Provider value={close}>
      {open ? (
        <div
          aria-hidden
          className="fixed inset-0 -z-10 bg-background/55 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-quick"
          onClick={close}
        />
      ) : null}
      <div
        className="relative flex"
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !open) return
          event.stopPropagation()
          close()
        }}
      >
        <Button
          variant={main && !quiet ? 'default' : 'surface'}
          size="icon"
          aria-label={name}
          title={name}
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={() => (open ? close() : setShown('open'))}
          className={cn(
            main ? FAB : MINI_FAB,
            main && quiet && 'border-border',
            open && !main && 'bg-muted',
          )}
        >
          <Icon
            aria-hidden
            className="transition-[rotate] duration-quick ease-out"
            style={open ? { rotate: main ? '45deg' : '90deg' } : undefined}
          />
        </Button>
        {shown !== 'closed' ? (
          <ul
            id={id}
            aria-label={name}
            aria-hidden={!open || undefined}
            inert={!open}
            data-closing={!open || undefined}
            className={cn(
              'dial-card absolute bottom-full mb-4 flex w-max min-w-[min(12.5rem,calc(100vw-2*var(--gutter)))] max-w-[calc(100vw-2*var(--gutter))] flex-col gap-0.5 glass-menu rounded-menu p-1.5',
              DIAL_ALIGN,
              DIAL_SIDEWAYS,
              DIAL_ASIDE,
            )}
          >
            {children}
          </ul>
        ) : null}
      </div>
    </CloseDial.Provider>
  )
}

export function SpeedDialAction({
  label,
  detail,
  icon: Icon,
  onClick,
  render,
  disabled,
}: {
  label: string
  detail?: string
  icon: LucideIcon
  onClick?: () => void
  render?: ReactElement
  disabled?: boolean
}) {
  const close = useContext(CloseDial)
  const detailId = useId()
  const named = { 'aria-label': label, 'aria-describedby': detail ? detailId : undefined }
  const look = cn(
    'w-full justify-start gap-3 rounded-thumb pr-4 pl-2 text-left text-base font-medium text-foreground transition-colors active:bg-muted',
    detail ? 'h-auto min-h-14 py-2' : 'h-12 large-text:h-auto large-text:min-h-12 large-text:py-1',
  )
  const choose = () => {
    onClick?.()
    close()
  }
  const face = (
    <>
      <KindTile icon={Icon} />
      <span className="flex min-w-0 flex-col">
        <span className="truncate large-text:leading-snug large-text:whitespace-normal">
          {label}
        </span>
        {detail ? (
          <span id={detailId} className="truncate text-sm font-normal text-muted-foreground">
            {detail}
          </span>
        ) : null}
      </span>
    </>
  )
  return (
    <li>
      {render ? (
        <ButtonLink variant="ghost" render={render} onClick={choose} className={look} {...named}>
          {face}
        </ButtonLink>
      ) : (
        <Button variant="ghost" disabled={disabled} onClick={choose} className={look} {...named}>
          {face}
        </Button>
      )}
    </li>
  )
}
