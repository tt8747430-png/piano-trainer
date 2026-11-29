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

/**
 * A sheet from the right as the boards' laptop popover. Each class names the right edge as well as
 * the axis, so it outranks the drawer's own placing of a panel from the right.
 */
/** `floating` on a laptop: PlayerDesk's card, 440 wide, 112 above the foot, 16 round, no bleed under it. */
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

/**
 * Where the card hangs, by the bar its button is in: a page's `ScreenHeader` (the boards' POPOVER,
 * 64 under the frame's top and 40 from its right) or the full-screen Player's and editor's
 * `ScoreBar` (PlayerDesk's and EditorLaptop's, 76 under the top, on the bar's 24 edge).
 */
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

/** The bar a sheet hangs from on a laptop, or none: it stays a bottom sheet. */
type Hung = keyof typeof HUNG_PLACE

const HungContext = createContext<Hung>('header')

/**
 * `rising` on a laptop: a run's Setup (the run boards' `PVSETL` popover), 620 wide, centred over the
 * floating bar it opens from beside the sidebar, its foot 250 over the window's.
 */
const RISING_CARD = [
  'data-[swipe-axis=x]:data-[swipe-direction=right]:top-auto',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:right-auto',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:bottom-62.5',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:left-[calc(50%+7.75rem-19.375rem)]',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:w-155',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:max-h-[calc(var(--app-height,100dvh)-16.625rem)]',
  'data-[swipe-axis=x]:data-[swipe-direction=right]:[--closed-transform:translate3d(0,0.5rem,0)]',
].join(' ')

/**
 * On a laptop, a sheet opened from a control in the page (a row, a transport's button, a chord, a
 * menu's item): the boards' POPOVER at that control, 380 wide unless it says, nothing dimmed behind
 * it, the page's own scroll and clicks kept, 4 from it. Its side and alignment are the trigger's to
 * say; unsaid, it lines up with the control's nearer edge (`alignBy`).
 */
export interface SheetAt {
  readonly side?: 'top' | 'bottom' | 'left' | 'right'
  readonly align?: 'start' | 'center' | 'end'
  /** Its width class: 320 (`w-80`), 380 (`w-95`, the default), 420 (`w-105`), 460 (`w-115`), 520 (`w-130`). */
  readonly width?: string
  /** The height it takes, as the boards' `ANCHOR` is told: 160 unless it says. */
  readonly tall?: number
}

/** What a popover stands at: the control itself, or a stand-in for one about to go (`justPressed`). */
type Anchor = Element | { getBoundingClientRect(): DOMRect; readonly contextElement: Element }

/** A sheet opened as a popover: where it stands, and the control it stands at. */
interface Popped extends SheetAt {
  readonly anchor: Anchor | null
}

const PoppedContext = createContext<Popped | null>(null)

/**
 * The span a control's popover is placed by: the nearest box that scrolls or the dialog it sits in (the
 * chart beside a rail's panel, a library's list), else the screen.
 */
function regionOf(anchor: Anchor): { readonly left: number; readonly right: number } {
  const control = anchor instanceof Element ? anchor : anchor.contextElement
  for (let box = control.parentElement; box; box = box.parentElement) {
    const { overflowY } = getComputedStyle(box)
    if (overflowY === 'auto' || overflowY === 'scroll' || box.getAttribute('role') === 'dialog')
      return box.getBoundingClientRect()
  }
  return { left: 0, right: window.innerWidth }
}

/**
 * The edge of its control a popover lines up with when the control does not say (the boards'
 * `ANCHOR`): the control's left edge left of its region's middle, its right edge past it, so a chord
 * in the chart's last column opens its sheet back over the chart, not off its edge, and a section's
 * name at 1024 opens over the chart, not back over the rail's panel beside it.
 */
function alignBy(anchor: Anchor | null): 'start' | 'end' {
  if (anchor === null) return 'start'
  const { left, right } = anchor.getBoundingClientRect()
  const region = regionOf(anchor)
  return left + right < region.left + region.right ? 'start' : 'end'
}

/**
 * The side of its control a popover opens on when the control does not say (the boards' `ANCHOR`):
 * under it, or over it where its height and 24 more would pass the screen's foot and there is more
 * room above, so a chord in the chart's last row opens its sheet over the chart, whole.
 */
function sideBy(anchor: Anchor | null, tall = 160): 'top' | 'bottom' {
  if (anchor === null) return 'bottom'
  const { top, bottom } = anchor.getBoundingClientRect()
  const under = window.innerHeight - bottom
  return bottom + 4 + tall > window.innerHeight - 24 && top > under ? 'top' : 'bottom'
}

const PRESSABLE = 'button, a[href], [role=button], [role=menuitem], [role=option], [role=row]'

/**
 * The control the learner last pressed or keyed: a sheet that opens from it stands at it. A menu's
 * item goes with its menu, so a sheet from a ··· menu stands at the ··· that opened the menu.
 */
let pressed: Element | null = null
let pressedAt = 0
/** The last control pressed outside every dialog: what opened the dialog a press inside was in. */
let opener: Element | null = null
/** Behind a press inside a dialog, what opened that dialog: Save in a form that closes as it saves. */
let behind: Element | null = null
/**
 * The control pressed just now, or none: a sheet a shortcut opens has no control to stand at. A press
 * inside a dialog that then closes (Save in Save as my chord sheet, then Share) leaves the sheet it
 * opens standing at what opened that dialog, not at the corner the vanished control leaves.
 */
const justPressed = (): Anchor | null => {
  if (performance.now() - pressedAt >= 1000 || pressed === null) return null
  const control = pressed
  const back = behind
  if (back === null) return control
  return {
    contextElement: control,
    getBoundingClientRect: () => {
      // The dialog it was pressed in may be closing (Save, then the sheet it opens): stand at its opener.
      const gone =
        !control.isConnected || control.closest('[data-ending-style], [data-closed]') !== null
      return (gone ? back : control).getBoundingClientRect()
    },
  }
}
/**
 * A sheet opened next stands at `control`, as if it were pressed: what a press just made (the chord
 * "+" adds) is where its sheet opens, not the control that made it.
 */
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

/** What opens a sheet: the drawer's own trigger, or the popover's on a laptop, named for the sheet. */
/** A sheet's head: Back, the title centred, its way out (Done, Cancel, Close), one column each. */
export const SHEET_HEAD = 'grid grid-cols-[minmax(3.5rem,1fr)_auto_minmax(3.5rem,1fr)] gap-2'

/** A sheet's way out at its head's end, in the link's ink. */
export const SHEET_DISMISS =
  'col-start-3 row-start-1 justify-self-end px-1 text-lg font-semibold text-link hover:bg-transparent hover:underline'

export function SheetTrigger(props: Parameters<typeof DrawerTrigger>[0]) {
  return use(PoppedContext) ? (
    <PopoverTrigger render={props.render}>{props.children}</PopoverTrigger>
  ) : (
    <DrawerTrigger {...props} />
  )
}

/** A sheet's held height, never past the room it may take. */
const holdTallest = holdTallestUnder('var(--drawer-content-max-height, 100dvh)')
/** A popover's held height, never past its room on its side of the control (its own `max-h`). */
const holdTallestPopped = holdTallestUnder('min(calc(var(--available-height) - 1rem), 47.5rem)')

/**
 * The app's bottom sheet: a drawer from the bottom that always shows its swipe handle. Every sheet
 * minds the phone's keyboard (Mindscape's, Base UI's `VirtualKeyboardProvider`): a field in it is
 * focused without the page scrolling to it, so the app behind never lifts, and the sheet rises
 * over the keyboard by the room it covers (`--drawer-keyboard-inset`).
 */
export function Sheet({
  children,
  hung,
  at,
  open,
  onOpenChange,
}: {
  children?: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * On a laptop, a screen's settings hung under the bar's button that opens them (the boards'
   * POPOVER), with nothing dimmed behind it, placed by that bar; a phone keeps the bottom sheet. The
   * sheet decides which by the screen's width, so no screen asks.
   */
  hung?: Hung
  /** On a laptop, a popover at the control that opened it (`SheetAt`); a phone keeps the bottom sheet. */
  at?: SheetAt
}) {
  const laptop = useMediaQuery(LAPTOP)
  // The control it opened from, taken as it opens (a sheet opened by its own trigger stands at that).
  const [anchor, setAnchor] = useState<Anchor | null>(null)
  const now = open === true && anchor === null ? justPressed() : null
  if (now !== null) setAnchor(now)
  if (open === false && anchor !== null) setAnchor(null)
  useClearsToast(open === true)
  if (at !== undefined && laptop)
    return (
      <Popover
        {...(open === undefined ? {} : { open })}
        onOpenChange={(next) => onOpenChange?.(next)}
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
      onOpenChange={(next) => onOpenChange?.(next)}
    >
      <HungContext value={hung ?? 'header'}>
        <DrawerPrimitive.VirtualKeyboardProvider>
          {children}
        </DrawerPrimitive.VirtualKeyboardProvider>
      </HungContext>
    </Drawer>
  )
}

/**
 * The sheet's panel (R42, the canvas's one sheet): its title centred, Done at its right, under it what it acts on (`description`, whole,
 * wrapping), a body that scrolls with room round it, and an optional footer parted from it by a
 * hairline, clear of the home indicator. What the body holds keeps its height, scrolling rather than
 * squeezed. Over the phone's keyboard the panel stands on it. On a phone on its side it takes nearly
 * the whole height, or its body would be a sliver; `full`, it takes it at every size (a preview
 * opened full screen) and its body's room passes to what it holds.
 */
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
  /** The title as drawn where its words alone would lose something (a chord's raised extension); `title` still names the sheet. */
  heading?: ReactNode
  description?: ReactNode
  /** What the sheet's tools do, where their names alone do not say: an ⓘ after the title (ADR 0096). */
  info?: ReactNode
  /** Where what the sheet acts on stands, beside its title (a draft's saved state, R31-E). */
  status?: ReactNode
  /** A page under the sheet's first: its Back, at the header's start, across from Done. */
  back?: ReactNode
  children: ReactNode
  footer?: ReactNode
  /** The whole screen's height at every size: a preview opened full screen (ADR 0115). */
  full?: boolean
  /** As tall as a sheet stands, whatever it holds: a sheet that is a screen (the library's filters). */
  tall?: boolean
  /**
   * On a laptop, a card floating over the screen's foot rather than a sheet across it: the Player's
   * Played through (PlayerDesk's, 440 wide, 112 above the window's foot, clear of the transport).
   */
  floating?: boolean
  /** On a laptop, the card 420 wide, as the board's POPOVER draws a list of kinds (Insert). */
  wide?: boolean
  /** On a laptop, the card rising over the floating bar it opens from: a run's Setup. */
  rising?: boolean
  /**
   * On a phone on its side, the half of the screen it stands on, away from what it edits, so that
   * stays in sight beside it (the Chord player's chord): there is no room above it for it.
   */
  aside?: 'start' | 'end'
  /** What takes the focus as it opens, in place of the panel: a picker's value. */
  initialFocus?: () => HTMLElement | true
  /** Its header's way out: Done; Cancel on a sheet that makes something (the canvas's NEWNAME); Close once it reports what was made (Import). */
  dismiss?: 'done' | 'cancel' | 'close'
}) {
  const { t } = useTranslation('common')
  const hung = use(HungContext)
  const popped = use(PoppedContext)
  // On a phone, what the sheet stands on (`LayerFloor`, from the screen's foot): the Chord player's
  // keys, which stay in sight above the scrim while a chord is changed (Chordify's chord sheet), with
  // room under the header for the chord it edits; a picker's sheet opened over it stands on them too.
  const floor = use(LayerFloor)
  const foot = floor > 0 ? `calc(${floor}px + env(safe-area-inset-bottom))` : undefined
  if (popped)
    return (
      <PopoverContent
        ref={holdTallestPopped}
        side={popped.side}
        align={popped.align ?? 'start'}
        sideOffset={4}
        // It keeps the side it was given and grows no taller than the room there, scrolling inside.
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
              <h2 className="font-sans text-lg/[normal] font-semibold text-balance break-words">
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
        // Standing on what is at the foot: no bleed under it, and its foot no longer the home indicator's;
        // on a short screen it stops 156 under the top (the header's 64, a chord's 60 and 16 round it), so the
        // chord it edits comes up above it, and scrolls inside.
        foot !== undefined &&
          'data-[swipe-direction=down]:bottom-(--sheet-foot) data-[swipe-direction=down]:after:hidden data-[swipe-direction=down]:[--drawer-content-max-height:min(calc((var(--app-height,100dvh)-var(--sheet-foot))*0.86),calc(var(--app-height,100dvh)-var(--sheet-foot)-env(safe-area-inset-top)-9.75rem))] landscape-phone:max-h-[calc(100dvh-1rem-var(--sheet-foot))]',
        // From the right, a laptop's settings (the boards' POPOVER, EditorLaptop's and PlayerDesk's
        // gear): a card hung under the bar's buttons, 380 wide (420 `wide`), as tall as it holds, 16
        // round with the hairline and the second shade; it fades in place.
        LAPTOP_CARD,
        HUNG_PLACE[hung],
        // At most 86% of the screen's height, as the boards' BSHEET: the bar stays in sight above it.
        'data-[swipe-axis=y]:[--drawer-content-max-height:calc(var(--app-height,100dvh)*0.86)]',
        // The room anchored while no keyboard is up: the phone's keyboard never squeezes it. A tall
        // sheet stands at that whole 86% (BSHEET's `tall`).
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
      {/* On a laptop the card is the boards' POPOVER: its title at the start, 16 in, and no Done (a
          click outside or Esc closes it); a page under the first keeps its Back and its title centred. */}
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
            'col-start-2 row-start-1 flex min-w-0 flex-col items-center gap-0.5 pt-2.5',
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
            <DrawerTitle className="font-sans text-lg leading-snug font-semibold text-balance break-words">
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
              className={cn(SHEET_DISMISS, 'group-data-[swipe-axis=x]/drawer-popup:sr-only')}
            />
          }
        >
          {dismiss === 'cancel'
            ? t('confirm.cancel')
            : dismiss === 'close'
              ? t('close')
              : t('done')}
        </DrawerClose>
      </DrawerHeader>
      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col gap-4 scroll-pt-9 group-data-[swipe-axis=x]/drawer-popup:gap-3 overflow-y-auto px-4 pt-1 pb-6 group-data-[swipe-axis=y]/drawer-popup:pb-10 *:shrink-0',
          // Standing on the keys, which hold the home indicator: 16 under its last row.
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
