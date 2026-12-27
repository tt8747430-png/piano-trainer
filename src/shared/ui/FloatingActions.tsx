import { Play, Square, type LucideIcon } from 'lucide-react'
import {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { cn, LAPTOP, useMediaQuery, useRootSize } from '@/shared/lib'
import { ButtonLink } from './ButtonLink'
import { FloatingContext } from './floating-context'
import { Button } from './primitives/button'

const filled = (Icon: LucideIcon) => (Icon === Play || Icon === Square ? 'fill-current' : undefined)

const ALIGN = 'flex-row items-center aside:flex-col'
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
  const [putAway, setPutAway] = useState(false)
  const [held, setHeld] = useState(0)
  const hold = useCallback(() => {
    setHeld((was) => was + 1)
    setPutAway(false)
    return () => setHeld((was) => was - 1)
  }, [])
  const hidden = putAway && held === 0
  const floating = useMemo(() => ({ column, bar, placeBar, hold }), [column, bar, placeBar, hold])
  const [shownScreen, setShownScreen] = useState(screen)
  if (shownScreen !== screen) {
    setShownScreen(screen)
    setPutAway(false)
  }
  useEffect(() => {
    if (held > 0) return undefined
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
      setPutAway((was) => !was)
    }
    document.addEventListener('click', tap)
    return () => document.removeEventListener('click', tap)
  }, [held])
  useRootSize(column, ROOM)
  return (
    <FloatingContext.Provider value={floating}>
      {children}
      <div
        data-slot="floating-host"
        data-hidden={hidden || undefined}
        className={cn(
          'pointer-events-none fixed inset-x-0 bottom-nav-bar z-dock mb-(--floating-gap) aside:bottom-docked flex px-gutter transition-[translate,opacity] duration-quick ease-out print:hidden data-hidden:translate-y-4 data-hidden:opacity-0 motion-reduce:transition-none landscape-phone:pr-gutter-safe lg:right-side-panel lg:left-sidebar lg:mb-8 lg:px-4 lg:group-data-[sidebar=collapsed]/main:left-sidebar-collapsed lg:group-data-[sidebar=focus]/main:left-0',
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
  const { column, bar, hold } = useContext(FloatingContext)
  useLayoutEffect(() => (floats ? hold() : undefined), [floats, hold])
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
      <Button size="lg" data-floating="wide" className={cn(FAB_EXTENDED, className)} {...props}>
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
      <ButtonLink size="lg" data-floating="wide" className={cn(FAB_EXTENDED, className)} {...props}>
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
