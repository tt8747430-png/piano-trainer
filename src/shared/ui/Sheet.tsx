import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import { createContext, use, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, LAPTOP, useMediaQuery } from '@/shared/lib'
import { LayerFloor } from '@/shared/lib/safe-area'
import { InfoTip } from './InfoTip'
import { Button } from './primitives/button'
import {
  Drawer,
  DrawerClose,
  DrawerTrigger,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from './primitives/drawer'
import { Popover, PopoverContent, PopoverTrigger } from './primitives/popover'
import { holdTallestUnder } from './hold-tallest'
import { useClearsToast } from './use-clears-toast'

const FLOATING_CARD = [
  'lg:max-w-110',
  'lg:data-[swipe-direction=down]:bottom-28',
  'lg:data-[swipe-direction=down]:rounded-control',
  'lg:data-[swipe-direction=down]:border-0',
  'lg:data-[swipe-direction=down]:after:hidden',
  'lg:max-h-[calc(var(--app-height,100dvh)-9rem)]',
  'lg:layer-shadow',
].join(' ')

const LAPTOP_CARD = [
  'data-[swipe-axis=x]:data-[swipe-direction=right]:mx-0',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:inset-y-auto',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:h-auto',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:w-95',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:max-w-[calc(100vw-5rem)]',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:max-h-[calc(var(--app-height,100dvh)-6.25rem)]',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:rounded-menu',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:border-0',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:pb-0',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:shadow-[0_0_0_1px_var(--color-hairline),var(--elevation-2)]',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:[--bleed:0px]',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:[--closed-transform:translate3d(0,-0.5rem,0)]',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:duration-200',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:data-starting-style:opacity-0',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:data-ending-style:opacity-0',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:[&>[data-slot=drawer-swipe-handle]]:hidden',
].join(' ')

const HUNG_PLACE = {
  header: [
    'data-[swipe-axis=x]:data-[swipe-direction=right]:top-16',
    'data-[swipe-axis=x]:data-[swipe-direction=right]:right-10',
  ].join(' '),
  'score-bar': [
    'data-[swipe-axis=x]:data-[swipe-direction=right]:top-19',
    'data-[swipe-axis=x]:data-[swipe-direction=right]:right-6',
  ].join(' '),
} as const

type Hung = keyof typeof HUNG_PLACE

const HungContext = createContext<Hung>('header')

const RISING_CARD = [
  'data-[swipe-axis=x]:data-[swipe-direction=right]:top-auto',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:right-auto',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:bottom-62.5',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:left-[calc(50%+7.75rem-19.375rem)]',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:w-155',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:max-h-[calc(var(--app-height,100dvh)-16.625rem)]',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:[--closed-transform:translate3d(0,0.5rem,0)]',
].join(' ')

export interface SheetAt {
  readonly side?: 'top' | 'bottom' | 'left' | 'right'
  readonly align?: 'start' | 'center' | 'end'
  readonly width?: string
  readonly tall?: number
}

type Anchor = Element | { getBoundingClientRect(): DOMRect; readonly contextElement: Element }

interface Popped extends SheetAt {
  readonly anchor: Anchor | null
}

const PoppedContext = createContext<Popped | null>(null)

function regionOf(anchor: Anchor): { readonly left: number; readonly right: number } {
  const control = anchor instanceof Element ? anchor : anchor.contextElement
  for (let box = control.parentElement; box; box = box.parentElement) {
    const { overflowY } = getComputedStyle(box)
    if (overflowY === 'auto' || overflowY === 'scroll' || box.getAttribute('role') === 'dialog')
      return box.getBoundingClientRect()
  }
  return { left: 0, right: window.innerWidth }
}

function alignBy(anchor: Anchor | null): 'start' | 'end' {
  if (anchor === null) return 'start'
  const { left, right } = anchor.getBoundingClientRect()
  const region = regionOf(anchor)
  return left + right < region.left + region.right ? 'start' : 'end'
}

function sideBy(anchor: Anchor | null, tall = 160): 'top' | 'bottom' {
  if (anchor === null) return 'bottom'
  const { top, bottom } = anchor.getBoundingClientRect()
  const under = window.innerHeight - bottom
  return bottom + 4 + tall > window.innerHeight - 24 && top > under ? 'top' : 'bottom'
}

const PRESSABLE = 'button, a[href], [role=button], [role=menuitem], [role=option], [role=row]'

let pressed: Element | null = null
let pressedAt = 0
let opener: Element | null = null
let behind: Element | null = null
const justPressed = (): Anchor | null => {
  if (performance.now() - pressedAt >= 1000 || pressed === null) return null
  const control = pressed
  const back = behind
  if (back === null) return control
  return {
    contextElement: control,
    getBoundingClientRect: () => {
      const gone =
        !control.isConnected || control.closest('[data-ending-style], [data-closed]') !== null
      return (gone ? back : control).getBoundingClientRect()
    },
  }
}
export function standAt(control: Element) {
  pressed = control
  opener = control
  behind = null
  pressedAt = performance.now()
}
function notePress(target: EventTarget | null) {
  if (!(target instanceof Element)) return
  const control = target.closest(PRESSABLE)
  if (control === null) return
  const menu = control.closest('[role=menu], [role=listbox]')
  pressed =
    (menu === null
      ? null
      : document.querySelector('[aria-haspopup][aria-expanded=true], [data-popup-open]')) ?? control
  const inDialog = control.closest('[role=dialog], [role=alertdialog]') !== null
  behind = inDialog ? opener : null
  if (!inDialog) opener = pressed
  pressedAt = performance.now()
}
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (event) => notePress(event.target), true)
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Enter' || event.key === ' ') notePress(document.activeElement)
    },
    true,
  )
}

export const SHEET_HEAD = 'grid grid-cols-[minmax(3.5rem,1fr)_auto_minmax(3.5rem,1fr)] gap-2'

export const SHEET_DISMISS =
  'col-start-3 row-start-1 justify-self-end px-1 text-lg font-semibold text-link hover:bg-transparent hover:underline'

export function SheetTrigger(props: Parameters<typeof DrawerTrigger>[0]) {
  return use(PoppedContext) ? (
    <PopoverTrigger render={props.render}>{props.children}</PopoverTrigger>
  ) : (
    <DrawerTrigger {...props} />
  )
}

const holdTallest = holdTallestUnder('var(--drawer-content-max-height, 100dvh)')
const holdTallestPopped = holdTallestUnder('min(calc(var(--available-height) - 1rem), 47.5rem)')

export function Sheet({
  children,
  hung,
  at,
  open,
  onOpenChange,
}: {
  children?: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean, event: Event) => void
  hung?: Hung
  at?: SheetAt
}) {
  const laptop = useMediaQuery(LAPTOP)
  const [anchor, setAnchor] = useState<Anchor | null>(null)
  const now = open === true && anchor === null ? justPressed() : null
  if (now !== null) setAnchor(now)
  if (open === false && anchor !== null) setAnchor(null)
  useClearsToast(open === true)
  if (at !== undefined && laptop)
    return (
      <Popover
        {...(open === undefined ? {} : { open })}
        onOpenChange={(next, details) => onOpenChange?.(next, details.event)}
      >
        <PoppedContext
          value={{
            ...at,
            align: at.align ?? alignBy(anchor),
            side: at.side ?? sideBy(anchor, at.tall),
            anchor: open === undefined ? null : anchor,
          }}
        >
          {children}
        </PoppedContext>
      </Popover>
    )
  const card = hung !== undefined && laptop
  return (
    <Drawer
      showSwipeHandle
      swipeDirection={card ? 'right' : 'down'}
      modal={!card}
      {...(open === undefined ? {} : { open })}
      onOpenChange={(next, details) => onOpenChange?.(next, details.event)}
    >
      <HungContext value={hung ?? 'header'}>
        <DrawerPrimitive.VirtualKeyboardProvider>
          {children}
        </DrawerPrimitive.VirtualKeyboardProvider>
      </HungContext>
    </Drawer>
  )
}

export function SheetContent({
  title,
  description,
  heading,
  info,
  status,
  back,
  children,
  footer,
  full = false,
  tall = false,
  floating = false,
  wide = false,
  rising = false,
  aside,
  initialFocus,
  dismiss = 'done',
}: {
  title: string
  heading?: ReactNode
  description?: ReactNode
  info?: ReactNode
  status?: ReactNode
  back?: ReactNode
  children: ReactNode
  footer?: ReactNode
  full?: boolean
  tall?: boolean
  floating?: boolean
  wide?: boolean
  rising?: boolean
  aside?: 'start' | 'end'
  initialFocus?: () => HTMLElement | true
  dismiss?: 'done' | 'cancel' | 'close' | 'none'
}) {
  const { t } = useTranslation('common')
  const hung = use(HungContext)
  const popped = use(PoppedContext)
  const floor = use(LayerFloor)
  const foot = floor > 0 ? `calc(${floor}px + env(safe-area-inset-bottom))` : undefined
  if (popped)
    return (
      <PopoverContent
        ref={holdTallestPopped}
        side={popped.side}
        align={popped.align ?? 'start'}
        sideOffset={4}
        collisionAvoidance={{ side: 'none', align: 'shift' }}
        {...(popped.anchor ? { anchor: popped.anchor } : {})}
        {...(initialFocus ? { initialFocus } : {})}
        aria-label={title}
        className={cn(
          'max-h-[min(calc(var(--available-height)-1rem),47.5rem)] gap-3 overflow-y-auto rounded-menu p-4 text-base',
          popped.width ?? 'w-95',
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {back}
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
              <h2 className="font-sans text-lg/5 font-semibold text-balance break-words">
                {heading ?? title}
              </h2>
              {info ? <InfoTip name={title}>{info}</InfoTip> : null}
              {status}
            </div>
            {description ? (
              <div className="text-sm leading-snug text-pretty break-words text-muted-foreground">
                {description}
              </div>
            ) : null}
          </div>
        </div>
        {children}
        {footer ? <div className="border-t border-hairline pt-3">{footer}</div> : null}
      </PopoverContent>
    )
  return (
    <DrawerContent
      ref={holdTallest}
      {...(initialFocus ? { initialFocus } : {})}
      style={foot === undefined ? undefined : { '--sheet-foot': foot }}
      className={cn(
        'page-column rounded-t-sheet bg-background pb-sheet-keyboard text-base landscape-phone:max-h-[calc(100dvh-1rem)]',
        foot !== undefined &&
          'data-[swipe-direction=down]:bottom-(--sheet-foot) data-[swipe-direction=down]:after:hidden data-[swipe-direction=down]:[--drawer-content-max-height:min(calc((var(--app-height,100dvh)-var(--sheet-foot))*0.86),calc(var(--app-height,100dvh)-var(--sheet-foot)-env(safe-area-inset-top)-9.75rem))] landscape-phone:max-h-[calc(100dvh-1rem-var(--sheet-foot))]',
        LAPTOP_CARD,
        HUNG_PLACE[hung],
        'data-[swipe-axis=y]:[--drawer-content-max-height:calc(var(--app-height,100dvh)*0.86)]',
        tall &&
          'h-[calc(var(--app-height,100dvh)*0.86)] landscape-phone:h-[calc(var(--app-height,100dvh)-1rem)]',
        full &&
          'h-[calc(var(--app-height,100dvh)-1rem)] max-h-[calc(var(--app-height,100dvh)-1rem)] max-w-5xl',
        floating && FLOATING_CARD,
        wide && 'data-[swipe-axis=x]:data-[swipe-direction=right]:w-105',
        rising && RISING_CARD,
        aside && 'landscape-phone:max-w-[min(26.25rem,50%)]',
        aside === 'start' && 'landscape-phone:ms-2 landscape-phone:me-auto',
        aside === 'end' && 'landscape-phone:ms-auto landscape-phone:me-2',
      )}
    >
      <DrawerHeader
        className={cn(
          SHEET_HEAD,
          'items-start px-4 pt-2.5 pb-2 text-center landscape-phone:pb-1 group-data-[swipe-axis=y]/drawer-popup:text-center',
          !back &&
            'group-data-[swipe-axis=x]/drawer-popup:grid-cols-1 group-data-[swipe-axis=x]/drawer-popup:pt-4 group-data-[swipe-axis=x]/drawer-popup:text-start',
        )}
      >
        {back ? <div className="col-start-1 row-start-1 justify-self-start">{back}</div> : null}
        <div
          className={cn(
            'col-start-2 row-start-1 flex min-w-0 flex-col items-center gap-0.5 pt-3',
            !back &&
              'group-data-[swipe-axis=x]/drawer-popup:col-start-1 group-data-[swipe-axis=x]/drawer-popup:items-start group-data-[swipe-axis=x]/drawer-popup:pt-0',
          )}
        >
          <div
            className={cn(
              'flex min-w-0 flex-wrap items-center justify-center gap-x-1.5 gap-y-1',
              !back && 'group-data-[swipe-axis=x]/drawer-popup:justify-start',
            )}
          >
            <DrawerTitle className="font-sans text-lg/5 font-semibold text-balance break-words">
              {heading ?? title}
            </DrawerTitle>
            {info ? <InfoTip name={title}>{info}</InfoTip> : null}
            {status}
          </div>
          {description ? (
            <DrawerDescription className="text-sm leading-snug text-pretty break-words text-muted-foreground">
              {description}
            </DrawerDescription>
          ) : null}
        </div>
        <DrawerClose
          render={
            <Button
              variant="ghost"
              className={cn(
                SHEET_DISMISS,
                dismiss === 'none' ? 'sr-only' : 'group-data-[swipe-axis=x]/drawer-popup:sr-only',
              )}
            />
          }
        >
          {dismiss === 'cancel'
            ? t('confirm.cancel')
            : dismiss === 'close' || dismiss === 'none'
              ? t('close')
              : t('done')}
        </DrawerClose>
      </DrawerHeader>
      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col gap-4 scroll-pt-9 group-data-[swipe-axis=x]/drawer-popup:gap-3 overflow-y-auto px-4 pt-1 pb-6 group-data-[swipe-axis=y]/drawer-popup:pb-10 *:shrink-0',
          foot !== undefined && 'group-data-[swipe-axis=y]/drawer-popup:pb-4',
        )}
      >
        {children}
      </div>
      {footer ? (
        <DrawerFooter className="border-t border-hairline px-4 pt-4 pb-sheet-foot">
          {footer}
        </DrawerFooter>
      ) : null}
    </DrawerContent>
  )
}
