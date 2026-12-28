import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { X } from 'lucide-react'
import {
  createContext,
  use,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { closestOf } from './lib/elements'
import { LAPTOP, useMediaQuery, WIDE } from './lib/use-media-query'
import { useHeldWhile } from './lib/use-held-while'
import { useRootSize } from './lib/use-root-size'
import { LayerFloor } from './lib/safe-area'
import { InfoTip } from './InfoTip'
import { justPressed, type Anchor } from './pressed-anchor'
import { Button } from './Button'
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
import { createSheetDrafts, SheetDraftContext } from './sheet-draft'
import { useClearsToast } from './use-clears-toast'
import { useOneSidePanel } from './use-one-side-panel'
import { usePageScroll } from './use-page-scroll'

const POPOVER_GAP = 8

const SIDE_PANEL =
  'text-base duration-move data-[swipe-direction=right]:rounded-l-none data-[swipe-axis=x]:sm:[--drawer-content-width:22rem] data-starting-style:opacity-0 data-ending-style:opacity-0 data-[swipe-direction=right]:[--closed-transform:translate3d(1rem,0,0)] max-xl:layer-shadow'

const BOTTOM_SHEET =
  'page-column rounded-t-window *:data-[slot=drawer-content]:flex-auto pb-sheet-keyboard text-base landscape-phone:max-h-[calc(100dvh-1rem)] data-[swipe-axis=y]:[--drawer-content-max-height:calc(var(--app-height,100dvh)*0.86)]'

const BesideContext = createContext(false)

const PAGE_ROOM = { inline: '--side-panel' }

interface PopoverPlace {
  readonly width?: string | undefined
  readonly side?: 'top' | 'bottom' | 'left' | 'right' | undefined
  readonly align?: 'start' | 'center' | 'end' | undefined
}

interface Popped extends PopoverPlace {
  readonly anchor: Anchor | null
}

const PoppedContext = createContext<Popped | null>(null)
const StandByContext = createContext<((trigger: HTMLElement | null) => void) | null>(null)
const FirstFocus = createContext<() => HTMLElement | true>(() => true)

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

function sideBy(anchor: Anchor | null, height = 280): 'top' | 'bottom' {
  if (anchor === null) return 'bottom'
  const { top, bottom } = anchor.getBoundingClientRect()
  const under = window.innerHeight - bottom
  return bottom + POPOVER_GAP + height > window.innerHeight - 24 && top > under ? 'top' : 'bottom'
}

const SHEET_HEAD =
  'grid grid-cols-[minmax(3.5rem,1fr)_auto_minmax(3.5rem,1fr)] gap-2 large-text:grid-cols-[auto_minmax(0,1fr)_auto]'

const SHEET_DISMISS =
  'col-start-3 row-start-1 justify-self-end px-1 text-lg font-semibold tracking-normal text-link large-text:text-[6vw] hover:bg-transparent hover:underline'

const DISMISS = { done: 'done', cancel: 'confirm.cancel', close: 'close' } as const

const CONTROL =
  'a, button, input, select, textarea, canvas, [role=button], [role=slider], [role=menuitem], [contenteditable]'

function onControl(event: Event): boolean {
  return event.target instanceof Element && event.target.closest(CONTROL) !== null
}

type TriggerProps = Omit<ComponentProps<'button'>, 'ref'> & {
  render?: ReactElement | ((props: ComponentProps<'button'>) => ReactElement)
}

export function SheetTrigger(props: TriggerProps) {
  const standBy = use(StandByContext)
  return standBy ? <PopoverTrigger ref={standBy} {...props} /> : <DrawerTrigger {...props} />
}

const holdTallest = holdTallestUnder('var(--drawer-content-max-height, 100dvh)')
const holdTallestPopped = holdTallestUnder('min(calc(var(--available-height) - 1rem), 47.5rem)')

interface SheetApply {
  readonly label: string
  readonly onApply: () => void
  readonly disabled?: boolean
  readonly reason?: string | undefined
}

interface SheetFrame extends PopoverPlace {
  children?: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean, event: Event, reason?: string) => void
  laptop?: 'bottom' | 'side' | 'popover'
  height?: number
  anchor?: Element | null
}

interface SheetFace {
  title: string
  heading?: ReactNode
  description?: ReactNode
  info?: ReactNode
  status?: ReactNode
  back?: ReactNode
  footer?: ReactNode
  size?: 'fit' | 'tall'
  aside?: 'start' | 'end'
  initialFocus?: () => HTMLElement | true
  finalFocus?: ComponentProps<typeof PopoverContent>['finalFocus']
  dismiss?: 'done' | 'cancel' | 'close'
}

interface WholeSheet extends SheetFrame, SheetFace {
  button?: ReactElement
  opens?: 'press' | 'double-press'
  apply?: SheetApply
}

type SheetInParts = SheetFrame & { [Key in keyof Omit<WholeSheet, keyof SheetFrame>]?: undefined }

export type SheetProps = WholeSheet | SheetInParts

export function Sheet(props: SheetProps) {
  if (props.title === undefined) return <SheetFrame {...props} />
  const { button, opens = 'press', apply, dismiss, footer, children, ...rest } = props
  return (
    <SheetFrame {...rest} doublePress={opens === 'double-press'}>
      {button ? <SheetTrigger render={button} /> : null}
      <SheetContent
        {...rest}
        dismiss={dismiss ?? (apply ? 'cancel' : 'done')}
        footer={
          apply ? (
            <>
              {footer}
              <ApplyFoot {...apply} />
            </>
          ) : (
            footer
          )
        }
      >
        {children}
      </SheetContent>
    </SheetFrame>
  )
}

function ApplyFoot({ label, onApply, disabled = false, reason }: SheetApply) {
  const { t } = useTranslation('common')
  const { close } = use(SheetDraftContext)
  const popped = use(PoppedContext) !== null
  return (
    <div className="flex justify-end gap-2">
      {popped ? (
        <Button tone="ghost" onClick={close}>
          {t('confirm.cancel')}
        </Button>
      ) : null}
      <Button
        wide={!popped}
        disabled={disabled}
        {...(reason ? { reason } : {})}
        onClick={() => {
          onApply()
          close()
        }}
      >
        {label}
      </Button>
    </div>
  )
}

function SheetFrame({
  children,
  open,
  onOpenChange,
  laptop: place = 'bottom',
  width,
  side,
  align,
  height,
  anchor: given,
  doublePress = false,
}: SheetFrame & { doublePress?: boolean }) {
  const [drafts] = useState(createSheetDrafts)
  const [own, setOwn] = useState(false)
  const shown = open ?? own
  const onLaptop = useMediaQuery(LAPTOP)
  const heldLaptop = useHeldWhile(shown, onLaptop)
  const [trigger, setTrigger] = useState<HTMLElement | null>(null)
  const [pressed, setPressed] = useState<Anchor | null>(null)
  const now = shown && pressed === null ? justPressed() : null
  if (now !== null) setPressed(now)
  if (!shown && pressed !== null) setPressed(null)
  useClearsToast(shown)
  const wide = useMediaQuery(WIDE)
  const panel = place === 'side' && onLaptop
  const change = (next: boolean, event: Event, reason = '') => {
    if (next && doublePress && event instanceof MouseEvent && event.detail === 1) return
    if (!next) drafts.leave(reason)
    setOwn(next)
    onOpenChange?.(next, event, reason)
  }
  useOneSidePanel(panel && shown, () => change(false, new Event('close')))
  const content = (
    <SheetDraftContext
      value={{ ...drafts, close: () => change(false, new Event('close'), 'close-press') }}
    >
      <FirstFocus value={drafts.focused}>{children}</FirstFocus>
    </SheetDraftContext>
  )
  if (place === 'popover' && heldLaptop) {
    const anchor = given ?? trigger ?? pressed
    return (
      <Popover
        open={shown}
        modal={trigger === null ? 'trap-focus' : false}
        onOpenChange={(next, details) => change(next, details.event, details.reason)}
      >
        <PoppedContext
          value={{
            width,
            align: align ?? alignBy(anchor),
            side: side ?? sideBy(anchor, height),
            anchor,
          }}
        >
          <StandByContext value={setTrigger}>{content}</StandByContext>
        </PoppedContext>
      </Popover>
    )
  }
  return (
    <Drawer
      showSwipeHandle={!onLaptop}
      swipeDirection={panel ? 'right' : 'down'}
      modal={!panel}
      open={shown}
      onOpenChange={(next, details) => {
        const left =
          details.reason === 'focus-out' ||
          (details.reason === 'outside-press' && onControl(details.event))
        if (panel && wide && left) return details.cancel()
        change(next, details.event, details.reason)
      }}
    >
      <PoppedContext value={null}>
        <StandByContext value={null}>
          <BesideContext value={panel}>
            <DrawerPrimitive.VirtualKeyboardProvider>
              {content}
            </DrawerPrimitive.VirtualKeyboardProvider>
          </BesideContext>
        </StandByContext>
      </PoppedContext>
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
  size = 'fit',
  aside,
  initialFocus,
  finalFocus,
  dismiss = 'done',
}: SheetFace & { children: ReactNode }) {
  const { t } = useTranslation('common')
  const beside = use(BesideContext)
  const firstField = use(FirstFocus)
  const head = useRef<HTMLDivElement>(null)
  const fieldOrSheet = () => {
    const field = (initialFocus ?? firstField)()
    return field === true
      ? (closestOf(head.current, '[data-slot=drawer-popup]', HTMLElement) ?? true)
      : field
  }
  const focus = {
    initialFocus: fieldOrSheet,
    ...(finalFocus === undefined ? {} : { finalFocus }),
  }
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
        sideOffset={POPOVER_GAP}
        collisionAvoidance={{ side: 'none', align: 'shift' }}
        {...(popped.anchor ? { anchor: popped.anchor } : {})}
        {...focus}
        aria-label={title}
        className={cn(
          'max-h-[min(calc(var(--available-height)-1rem),47.5rem)] gap-3 overflow-x-hidden overflow-y-auto text-base',
          popped.width ?? 'w-95',
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          {back}
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <h2 className="text-lg/tight font-semibold tracking-title text-balance break-words">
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
        {footer ? <div className="border-t border-border pt-3">{footer}</div> : null}
        <PopoverPrimitive.Close tabIndex={-1} className="sr-only">
          {t('close')}
        </PopoverPrimitive.Close>
      </PopoverContent>
    )
  return (
    <DrawerContent
      ref={beside ? setPanel : holdTallest}
      {...focus}
      style={foot === undefined || beside ? undefined : { '--sheet-foot': foot }}
      className={cn(
        beside ? SIDE_PANEL : BOTTOM_SHEET,
        !beside &&
          foot !== undefined &&
          'data-[swipe-direction=down]:bottom-(--sheet-foot) data-[swipe-direction=down]:after:hidden data-[swipe-direction=down]:[--drawer-content-max-height:min(calc((var(--app-height,100dvh)-var(--sheet-foot))*0.86),calc(var(--app-height,100dvh)-var(--sheet-foot)-env(safe-area-inset-top)-9.75rem))] landscape-phone:max-h-[calc(100dvh-1rem-var(--sheet-foot))]',
        size === 'tall' &&
          'h-[calc(var(--app-height,100dvh)*0.86)] landscape-phone:h-[calc(var(--app-height,100dvh)-1rem)]',
        aside && 'landscape-phone:max-w-[min(26.25rem,50%)]',
        aside === 'start' && 'landscape-phone:ms-2 landscape-phone:me-auto',
        aside === 'end' && 'landscape-phone:ms-auto landscape-phone:me-2',
      )}
    >
      <DrawerHeader
        ref={head}
        className={cn(
          SHEET_HEAD,
          'items-start px-4 pt-3 pb-2 text-center landscape-phone:pb-1 group-data-[swipe-axis=y]/drawer-popup:text-center',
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
            'col-start-2 row-start-1 flex min-w-0 flex-col items-center gap-1',
            beside ? 'items-start' : 'pt-3 large-text:pt-2',
          )}
        >
          <div
            className={cn(
              'flex min-w-0 flex-wrap items-center justify-center gap-x-2 gap-y-1',
              beside && 'justify-start',
            )}
          >
            <DrawerTitle
              className={cn(
                'text-lg/tight text-balance wrap-anywhere hyphens-long-words large-text:text-[7vw]',
                beside && 'text-xl/tight',
              )}
            >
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
                tone="ghost"
                icon={X}
                label={t('close')}
                className="col-start-3 row-start-1"
              />
            }
          />
        ) : (
          <DrawerClose
            render={
              <Button tone="ghost" className={SHEET_DISMISS}>
                {t(DISMISS[dismiss])}
              </Button>
            }
          />
        )}
      </DrawerHeader>
      <div
        {...pageScroll}
        className={cn(
          'flex min-h-0 flex-auto flex-col gap-4 scroll-pt-9 -mt-0.5 overflow-y-auto px-4 pt-2 pb-6 group-data-[swipe-axis=y]/drawer-popup:pb-8 *:shrink-0',
          beside && 'mt-0 pt-4',
          foot !== undefined && 'group-data-[swipe-axis=y]/drawer-popup:pb-4',
        )}
      >
        {children}
      </div>
      {footer ? (
        <DrawerFooter className="border-t border-border px-4 pt-4 pb-sheet-foot">
          {footer}
        </DrawerFooter>
      ) : null}
    </DrawerContent>
  )
}
