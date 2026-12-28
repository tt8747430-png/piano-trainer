import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { X } from 'lucide-react'
import {
  createContext,
  use,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { LAPTOP, useMediaQuery, WIDE } from './lib/use-media-query'
import { useRootSize } from './lib/use-root-size'
import { LayerFloor } from './lib/safe-area'
import { InfoTip } from './InfoTip'
import { justPressed, type Anchor } from './pressed-anchor'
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
import { useOneSidePanel } from './use-one-side-panel'
import { usePageScroll } from './use-page-scroll'

const FLOATING_CARD = [
  'lg:max-w-110',
  'lg:data-[swipe-direction=down]:bottom-28',
  'lg:data-[swipe-direction=down]:rounded-control',
  'lg:data-[swipe-direction=down]:border-0',
  'lg:data-[swipe-direction=down]:after:hidden',
  'lg:max-h-[calc(var(--app-height,100dvh)-9rem)]',
  'lg:layer-shadow',
].join(' ')

const SIDE_PANEL =
  'bg-background text-base duration-quick data-[swipe-direction=right]:rounded-l-none data-[swipe-axis=x]:sm:[--drawer-content-width:22rem] data-starting-style:opacity-0 data-ending-style:opacity-0 data-[swipe-direction=right]:[--closed-transform:translate3d(1rem,0,0)] max-xl:layer-shadow'

const BOTTOM_SHEET =
  'page-column rounded-t-window bg-background *:data-[slot=drawer-content]:flex-auto pb-sheet-keyboard text-base landscape-phone:max-h-[calc(100dvh-1rem)] data-[swipe-axis=y]:[--drawer-content-max-height:calc(var(--app-height,100dvh)*0.86)]'

const BesideContext = createContext(false)

const PAGE_ROOM = { inline: '--side-panel' }

interface SheetAt {
  readonly side?: 'top' | 'bottom' | 'left' | 'right'
  readonly align?: 'start' | 'center' | 'end'
  readonly width?: string
  readonly tall?: number
}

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

function sideBy(anchor: Anchor | null, tall = 280): 'top' | 'bottom' {
  if (anchor === null) return 'bottom'
  const { top, bottom } = anchor.getBoundingClientRect()
  const under = window.innerHeight - bottom
  return bottom + 4 + tall > window.innerHeight - 24 && top > under ? 'top' : 'bottom'
}

export const SHEET_HEAD =
  'grid grid-cols-[minmax(3.5rem,1fr)_auto_minmax(3.5rem,1fr)] gap-2 large-text:grid-cols-[auto_minmax(0,1fr)_auto]'

export const SHEET_DISMISS =
  'col-start-3 row-start-1 justify-self-end px-1 text-lg font-semibold text-link large-text:text-[6vw] hover:bg-transparent hover:underline'

const CONTROL =
  'a, button, input, select, textarea, canvas, [role=button], [role=slider], [role=menuitem], [contenteditable]'

function onControl(event: Event): boolean {
  return event.target instanceof Element && event.target.closest(CONTROL) !== null
}

type TriggerProps = Omit<ComponentProps<'button'>, 'ref'> & { render?: ReactElement }

export function SheetTrigger(props: TriggerProps) {
  return use(PoppedContext) ? <PopoverTrigger {...props} /> : <DrawerTrigger {...props} />
}

const holdTallest = holdTallestUnder('var(--drawer-content-max-height, 100dvh)')
const holdTallestPopped = holdTallestUnder('min(calc(var(--available-height) - 1rem), 47.5rem)')

export function Sheet({
  children,
  beside = false,
  at,
  open,
  onOpenChange,
}: {
  children?: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean, event: Event, reason?: string) => void
  beside?: boolean
  at?: SheetAt
}) {
  const laptop = useMediaQuery(LAPTOP)
  const [anchor, setAnchor] = useState<Anchor | null>(null)
  const now = open === true && anchor === null ? justPressed() : null
  if (now !== null) setAnchor(now)
  if (open === false && anchor !== null) setAnchor(null)
  useClearsToast(open === true)
  const wide = useMediaQuery(WIDE)
  const panel = beside && laptop
  useOneSidePanel(panel && open === true, () => onOpenChange?.(false, new Event('close')))
  if (at !== undefined && laptop)
    return (
      <Popover
        {...(open === undefined ? {} : { open, modal: 'trap-focus' })}
        onOpenChange={(next, details) => onOpenChange?.(next, details.event, details.reason)}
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
  return (
    <Drawer
      showSwipeHandle={!laptop}
      swipeDirection={panel ? 'right' : 'down'}
      modal={!panel}
      {...(open === undefined ? {} : { open })}
      onOpenChange={(next, details) => {
        const left =
          details.reason === 'focus-out' ||
          (details.reason === 'outside-press' && onControl(details.event))
        if (panel && wide && left) return details.cancel()
        onOpenChange?.(next, details.event, details.reason)
      }}
    >
      <BesideContext value={panel}>
        <DrawerPrimitive.VirtualKeyboardProvider>
          {children}
        </DrawerPrimitive.VirtualKeyboardProvider>
      </BesideContext>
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
  aside?: 'start' | 'end'
  initialFocus?: () => HTMLElement | true
  dismiss?: 'done' | 'cancel' | 'close'
}) {
  const { t } = useTranslation('common')
  const beside = use(BesideContext)
  const wide = useMediaQuery(WIDE)
  const [panel, setPanel] = useState<HTMLDivElement | null>(null)
  useRootSize(wide ? panel : null, PAGE_ROOM)
  const popped = use(PoppedContext)
  const floor = use(LayerFloor)
  const pageScroll = usePageScroll(back ? title : null, popped ? holdTallestPopped : undefined)
  const foot = floor > 0 ? `calc(${floor}px + env(safe-area-inset-bottom))` : undefined
  if (popped)
    return (
      <PopoverContent
        {...pageScroll}
        side={popped.side}
        align={popped.align ?? 'start'}
        sideOffset={4}
        collisionAvoidance={{ side: 'none', align: 'shift' }}
        {...(popped.anchor ? { anchor: popped.anchor } : {})}
        {...(initialFocus ? { initialFocus } : {})}
        aria-label={title}
        className={cn(
          'max-h-[min(calc(var(--available-height)-1rem),47.5rem)] gap-3 overflow-x-hidden overflow-y-auto rounded-menu p-4 text-base',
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
        <PopoverPrimitive.Close tabIndex={-1} className="sr-only">
          {t('close')}
        </PopoverPrimitive.Close>
      </PopoverContent>
    )
  return (
    <DrawerContent
      ref={beside ? setPanel : holdTallest}
      {...(initialFocus ? { initialFocus } : {})}
      style={foot === undefined || beside ? undefined : { '--sheet-foot': foot }}
      className={cn(
        beside ? SIDE_PANEL : BOTTOM_SHEET,
        !beside &&
          foot !== undefined &&
          'data-[swipe-direction=down]:bottom-(--sheet-foot) data-[swipe-direction=down]:after:hidden data-[swipe-direction=down]:[--drawer-content-max-height:min(calc((var(--app-height,100dvh)-var(--sheet-foot))*0.86),calc(var(--app-height,100dvh)-var(--sheet-foot)-env(safe-area-inset-top)-9.75rem))] landscape-phone:max-h-[calc(100dvh-1rem-var(--sheet-foot))]',
        tall &&
          'h-[calc(var(--app-height,100dvh)*0.86)] landscape-phone:h-[calc(var(--app-height,100dvh)-1rem)]',
        full &&
          'h-[calc(var(--app-height,100dvh)-1rem)] max-h-[calc(var(--app-height,100dvh)-1rem)] max-w-5xl',
        floating && FLOATING_CARD,
        aside && 'landscape-phone:max-w-[min(26.25rem,50%)]',
        aside === 'start' && 'landscape-phone:ms-2 landscape-phone:me-auto',
        aside === 'end' && 'landscape-phone:ms-auto landscape-phone:me-2',
      )}
    >
      <DrawerHeader
        className={cn(
          SHEET_HEAD,
          'items-start px-4 pt-2.5 pb-2 text-center landscape-phone:pb-1 group-data-[swipe-axis=y]/drawer-popup:text-center',
          beside &&
            'min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 py-2 pr-2 text-start line-b',
          beside && back && 'pl-2',
        )}
      >
        {back ? (
          <div className={cn('col-start-1 row-start-1 justify-self-start', beside && 'me-2')}>
            {back}
          </div>
        ) : null}
        <div
          className={cn(
            'col-start-2 row-start-1 flex min-w-0 flex-col items-center gap-0.5',
            beside ? 'items-start' : 'pt-3 large-text:pt-1.5',
          )}
        >
          <div
            className={cn(
              'flex min-w-0 flex-wrap items-center justify-center gap-x-1.5 gap-y-1',
              beside && 'justify-start',
            )}
          >
            <DrawerTitle className="font-sans text-lg/5 font-semibold text-balance wrap-anywhere hyphens-long-words large-text:text-[7vw]">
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
        {beside ? (
          <DrawerClose
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label={t('close')}
                title={t('close')}
                className="col-start-3 row-start-1"
              />
            }
          >
            <X aria-hidden />
          </DrawerClose>
        ) : (
          <DrawerClose render={<Button variant="ghost" className={SHEET_DISMISS} />}>
            {dismiss === 'cancel'
              ? t('confirm.cancel')
              : dismiss === 'close'
                ? t('close')
                : t('done')}
          </DrawerClose>
        )}
      </DrawerHeader>
      <div
        {...pageScroll}
        className={cn(
          'flex min-h-0 flex-auto flex-col gap-4 scroll-pt-9 -mt-0.5 overflow-y-auto px-4 pt-1.5 pb-6 group-data-[swipe-axis=y]/drawer-popup:pb-10 *:shrink-0',
          beside && 'mt-0 pt-4',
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
