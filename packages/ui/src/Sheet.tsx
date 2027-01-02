import { useWayBack, type WayBack } from './use-way-back'
import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { PanelRight, PictureInPicture2, X } from 'lucide-react'
import { createContext, use, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { chosenInList } from './first-field'
import { closestOf } from './lib/elements'
import { LAPTOP, useMediaQuery } from './lib/use-media-query'
import { useHeldWhile } from './lib/use-held-while'
import { LayerFloor } from './lib/safe-area'
import { alignBy, CENTRED_WIDTH } from './popover-align'
import { justPressed, onlyCloses, pageTop, type Anchor } from './pressed-anchor'
import { heldAcross } from './held-anchor'
import { Button } from './Button'
import { Ground } from './Ground'
import { PanelEdge } from './PanelEdge'
import { sizedBy } from './panel-size'
import { SIDE_PANEL, usePanelRoom, usePanelWindow } from './panel-memory'
import type { PanelWindow } from './rail-panel'
import { useFloatingPanel } from './use-floating-panel'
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
import { BESIDE_PAGE_HOOK } from './lib/dom-hooks'
import { useOneSidePanel } from './use-one-side-panel'
import { usePageScroll } from './use-page-scroll'
import { useSidePanelRoom } from './use-side-panel-room'

const POPOVER_GAP = 8
const POPOVER_EDGE = 24

const DOCKED = { mode: 'right', at: { right: 32, top: 88 } } as const

const BESIDE =
  'text-base duration-move *:data-[slot=drawer-content]:min-w-0 *:data-[slot=drawer-content]:overflow-visible data-[swipe-axis=x]:sm:[--drawer-content-width:var(--live-side,var(--panel-side,22rem))] data-starting-style:opacity-0 data-ending-style:opacity-0 data-[swipe-direction=right]:[--closed-transform:translate3d(1rem,0,0)]'
const BESIDE_IN = {
  docked: 'data-[swipe-direction=right]:rounded-l-none',
  float:
    'layer data-[swipe-axis=x]:bottom-auto data-[swipe-direction=right]:rounded-window after:hidden',
} as const

const BOTTOM_SHEET =
  'page-column rounded-t-window *:data-[slot=drawer-content]:flex-auto pb-sheet-keyboard text-base landscape-phone:max-h-[calc(100dvh-1rem)] data-[swipe-axis=y]:[--drawer-content-max-height:calc(var(--app-height,100dvh)*0.86)]'

const BesideContext = createContext<PanelWindow | null>(null)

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

interface Stood {
  readonly from: Anchor
  readonly open: boolean
  readonly anchor: Anchor
  readonly align: 'start' | 'center' | 'end'
  readonly side: PopoverSide
}

type PopoverSide = 'top' | 'bottom' | 'left' | 'right'

function sideBy(anchor: Anchor, height = 280): PopoverSide {
  const { top, bottom, left, right } = anchor.getBoundingClientRect()
  const tall = POPOVER_GAP + height + POPOVER_EDGE
  const wide = POPOVER_GAP + CENTRED_WIDTH + POPOVER_EDGE
  const under = window.innerHeight - bottom
  const after = window.innerWidth - right
  if (under >= tall) return 'bottom'
  if (top >= tall) return 'top'
  if (Math.max(left, after) >= wide) return left > after ? 'left' : 'right'
  return top > under ? 'top' : 'bottom'
}

const SHEET_HEAD =
  'grid grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] gap-2 narrow-phone:grid-cols-[auto_minmax(0,1fr)_auto] large-text:grid-cols-[auto_minmax(0,1fr)_auto]'

const SHEET_DISMISS =
  'col-start-3 row-start-1 justify-self-end px-1 text-lg font-semibold tracking-normal text-link large-text:text-[6vw] reacts-not hover:underline'

const DISMISS = { done: 'done', cancel: 'confirm.cancel', close: 'close' } as const

const pressesOf = (event: Event): number => (event instanceof MouseEvent ? event.detail : 0)

const CONTROL =
  'a, button, input, select, textarea, canvas, [role=button], [role=slider], [role=menuitem], [contenteditable]'

function onControl(event: Event): boolean {
  return event.target instanceof Element && event.target.closest(CONTROL) !== null
}

function SheetTrigger({ button }: { button: ReactElement }) {
  const standBy = use(StandByContext)
  return standBy ? (
    <PopoverTrigger ref={standBy} render={button} />
  ) : (
    <DrawerTrigger render={button} />
  )
}

const holdTallest = holdTallestUnder('var(--drawer-content-max-height, 100dvh)')
const holdTallestPopped = holdTallestUnder('min(calc(var(--available-height) - 1rem), 47.5rem)')

interface SheetApply {
  readonly label: string
  readonly onApply: () => void
  readonly disabled?: boolean
  readonly reason?: string | undefined
}

type SheetPlace =
  | {
      laptop?: 'bottom' | 'side'
      width?: undefined
      side?: undefined
      align?: undefined
      height?: undefined
      anchor?: undefined
    }
  | ({ laptop: 'popover'; height?: number; anchor?: Element | null } & PopoverPlace)

type SheetFrameProps = SheetPlace & {
  open?: boolean | undefined
  onOpenChange?: ((open: boolean, event: Event, reason?: string) => void) | undefined
  opens?: 'press' | 'double-press'
  children?: ReactNode
}

interface SheetContentProps {
  title: string
  heading?: ReactNode
  description?: ReactNode
  back?: WayBack | undefined
  footer?: ReactNode
  size?: 'fit' | 'tall' | undefined
  aside?: 'start' | 'end' | undefined
  initialFocus?: (() => HTMLElement | true) | undefined
  dismiss?: 'done' | 'cancel' | 'close' | undefined
  held?: boolean
  children?: ReactNode
}

type SheetProps = SheetFrameProps &
  SheetContentProps & {
    button?: ReactElement | undefined
    apply?: SheetApply
  }

export function Sheet({
  title,
  heading,
  description,
  back,
  footer,
  size,
  aside,
  initialFocus,
  apply,
  dismiss = apply ? 'cancel' : 'done',
  held = false,
  button,
  children,
  ...frame
}: SheetProps) {
  const foot = apply ? (
    <>
      {footer}
      <ApplyFoot {...apply} />
    </>
  ) : (
    footer
  )
  return (
    <SheetFrame {...frame} held={held}>
      {button ? <SheetTrigger button={button} /> : null}
      <SheetContent
        {...{ title, heading, description, back, size, aside, initialFocus, dismiss, held }}
        footer={foot}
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
  held,
  opens = 'press',
}: SheetFrameProps & { held: boolean }) {
  const [drafts] = useState(createSheetDrafts)
  const [own, setOwn] = useState(false)
  const shown = open ?? own
  const onLaptop = useHeldWhile(shown, useMediaQuery(LAPTOP))
  const [trigger, setTrigger] = useState<HTMLElement | null>(null)
  const [pressed, setPressed] = useState<Anchor | null>(null)
  const [stood, setStood] = useState<Stood | null>(null)
  const now = shown && pressed === null ? justPressed() : null
  if (now !== null) setPressed(now)
  if (!shown && pressed !== null) setPressed(null)
  useClearsToast(shown)
  const panel = place === 'side' && onLaptop
  const win = usePanelWindow(SIDE_PANEL.panel, DOCKED)
  const sideWidth = usePanelRoom(SIDE_PANEL)
  const docked = win.mode !== 'float'
  const [stands, setStands] = useState(shown)
  if (shown && !stands) setStands(true)
  useSidePanelRoom(panel && docked && stands, sideWidth)
  const change = (next: boolean, event: Event, reason = '') => {
    if (next && opens === 'double-press' && pressesOf(event) === 1) return
    if (!next && reason === 'trigger-press' && pressesOf(event) === 2) return
    if (!next && held) return
    if (!next && reason === 'outside-press') onlyCloses(event, pressed)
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
  const popped = place === 'popover' && onLaptop
  const from = given ?? trigger ?? now ?? pressed ?? pageTop
  if (popped && shown && (stood?.from !== from || !stood.open)) {
    const opensTo = side ?? sideBy(from, height)
    setStood({
      from,
      open: true,
      anchor: given ? from : heldAcross(from),
      align:
        opensTo === 'left' || opensTo === 'right'
          ? 'center'
          : alignBy(from, align === 'center' ? CENTRED_WIDTH : undefined),
      side: opensTo,
    })
  }
  if (!shown && stood?.open) setStood({ ...stood, open: false })
  if (popped) {
    return (
      <Popover
        open={shown}
        modal={trigger === null ? 'trap-focus' : false}
        onOpenChange={(next, details) => change(next, details.event, details.reason)}
      >
        <PoppedContext
          value={{
            width,
            align: align === 'center' ? stood?.align : (align ?? stood?.align),
            side: stood?.side,
            anchor: stood?.anchor ?? null,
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
      onOpenChangeComplete={(open) => {
        if (!open) setStands(false)
      }}
      onOpenChange={(next, details) => {
        const left =
          details.reason === 'focus-out' ||
          (details.reason === 'outside-press' && onControl(details.event))
        if ((held && !next) || (panel && left)) return details.cancel()
        change(next, details.event, details.reason)
      }}
    >
      <PoppedContext value={null}>
        <StandByContext value={null}>
          <BesideContext value={panel ? win : null}>
            <DrawerPrimitive.VirtualKeyboardProvider>
              {content}
            </DrawerPrimitive.VirtualKeyboardProvider>
          </BesideContext>
        </StandByContext>
      </PoppedContext>
    </Drawer>
  )
}

const SHEET_POPUP = '[data-slot=drawer-popup], [data-slot=popover-content]'

function SheetContent({
  title,
  description,
  heading,
  back,
  children,
  footer,
  size = 'fit',
  aside,
  initialFocus,
  dismiss = 'done',
  held = false,
}: SheetContentProps) {
  const { leave } = use(SheetDraftContext)
  const wayBack = useWayBack(back)
  const { t } = useTranslation('common')
  const win = use(BesideContext)
  const beside = win !== null
  const { style: floating, drag } = useFloatingPanel(win)
  const firstField = use(FirstFocus)
  const head = useRef<HTMLDivElement>(null)
  const popped = use(PoppedContext)
  const fieldOrSheet = (opened?: string) => {
    const field = (initialFocus ?? firstField)()
    if (field !== true) return field
    const popup = closestOf(head.current, SHEET_POPUP, HTMLElement)
    const chosen = chosenInList(popup, head.current)
    if (chosen || (popped && opened === 'keyboard')) return chosen ?? true
    return popup ?? true
  }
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
        initialFocus={fieldOrSheet}
        aria-label={title}
        className={cn(
          'max-h-[min(calc(var(--available-height)-1rem),47.5rem)] min-h-(--held-height,0px) gap-3 overflow-x-hidden overflow-y-auto text-base',
          footer && 'scroll-pb-20',
          popped.width ?? 'w-95',
        )}
      >
        <div ref={head} className="flex min-w-0 items-center gap-2">
          {back ? <Button {...wayBack} /> : null}
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="part-title break-words">{heading ?? title}</h2>
            {description ? (
              <div className="text-sm text-pretty break-words text-muted-foreground">
                {description}
              </div>
            ) : null}
          </div>
        </div>
        <Ground is="popover">{children}</Ground>
        {footer ? (
          <div className="sticky -bottom-4 z-raised **:-scroll-mb-20 -mx-4 -mb-4 border-t border-border bg-popover px-4 pt-3 pb-4">
            {footer}
          </div>
        ) : null}
        <PopoverPrimitive.Close tabIndex={-1} className="sr-only">
          {t('close')}
        </PopoverPrimitive.Close>
      </PopoverContent>
    )
  return (
    <DrawerContent
      ref={beside ? undefined : holdTallest}
      initialFocus={fieldOrSheet}
      style={beside ? floating : foot === undefined ? undefined : { '--sheet-foot': foot }}
      {...(floating ? { 'data-base-ui-swipe-ignore': '' } : {})}
      {...BESIDE_PAGE_HOOK.when(beside)}
      {...(beside ? sizedBy(SIDE_PANEL.panel) : {})}
      className={cn(
        beside ? [BESIDE, BESIDE_IN[floating ? 'float' : 'docked']] : BOTTOM_SHEET,
        !beside &&
          'min-h-(--held-height,0px) transition-[transform,height,min-height,opacity] data-nested-drawer-open:min-h-0',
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
        onPointerDown={beside ? drag : undefined}
        className={cn(
          SHEET_HEAD,
          'items-start px-4 pt-3 pb-2 text-center landscape-phone:pb-1 group-data-[swipe-axis=y]/drawer-popup:text-center',
          beside &&
            'min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-2 py-2 text-start line-b',
          beside && !back && 'ps-4',
          floating && 'cursor-grab touch-none active:cursor-grabbing',
        )}
      >
        {back ? (
          <div className={cn('col-start-1 row-start-1 justify-self-start', beside && 'me-2')}>
            <Button {...wayBack} />
          </div>
        ) : null}
        <div
          className={cn(
            'col-start-2 row-start-1 flex min-w-0 flex-col items-center gap-1',
            beside ? 'items-start' : 'pt-3 large-text:pt-2',
            beside && !back && 'col-span-2 col-start-1',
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
          {description ? (
            <DrawerDescription className="text-sm text-pretty break-words text-muted-foreground">
              {description}
            </DrawerDescription>
          ) : null}
        </div>
        {win ? (
          <div className="col-start-3 row-start-1 flex gap-1">
            <Button
              tone="ghost"
              icon={floating ? PanelRight : PictureInPicture2}
              label={t(floating ? 'dockRight' : 'floatPanel')}
              onClick={() => win.onMode(floating ? 'right' : 'float')}
            />
            <DrawerClose
              render={<Button tone="ghost" icon={X} label={t('close')} disabled={held} />}
            />
          </div>
        ) : (
          <DrawerClose
            render={
              <Button
                tone="ghost"
                disabled={held}
                className={SHEET_DISMISS}
                onClick={() => (dismiss === 'done' ? leave('done') : undefined)}
              >
                {t(DISMISS[dismiss])}
              </Button>
            }
          />
        )}
      </DrawerHeader>
      <div
        {...pageScroll}
        className={cn(
          'flex min-h-0 flex-auto flex-col gap-4 scroll-pt-9 -mt-0.5 overflow-y-auto focus-visible:-outline-offset-3 px-4 pt-2 pb-6 group-data-[swipe-axis=y]/drawer-popup:pb-8 *:shrink-0',
          beside && 'mt-0 pt-4',
          foot !== undefined && 'group-data-[swipe-axis=y]/drawer-popup:pb-4',
        )}
      >
        <Ground is="page">{children}</Ground>
      </div>
      {footer ? (
        <DrawerFooter className="border-t border-border px-4 pt-4 pb-sheet-foot">
          {footer}
        </DrawerFooter>
      ) : null}
      {beside ? <PanelEdge {...SIDE_PANEL} side="left" label={t('resize.width')} /> : null}
    </DrawerContent>
  )
}
