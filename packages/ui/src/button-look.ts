import type { ButtonPlace } from './button-place'
import { cn } from './lib/cn'
import { COARSE_REACH } from './lib/coarse-reach'

export type ButtonTone =
  'primary' | 'outline' | 'quiet' | 'ghost' | 'link' | 'destructive' | 'destructive-ghost'
export type ButtonSize = 'default' | 'large'
export type PressedTone = 'blue' | 'green' | 'red'

const BAR_PLACES: ReadonlySet<ButtonPlace> = new Set(['header', 'foot', 'side'])

export const inPageToolbar = (place: ButtonPlace) => BAR_PLACES.has(place)
export const inPlayerBar = (place: ButtonPlace) =>
  place === 'player-laptop' || place === 'player-phone'

const VARIANTS = {
  primary: 'default',
  outline: 'outline',
  quiet: 'quiet',
  ghost: 'ghost',
  link: 'link',
  destructive: 'destructive',
  'destructive-ghost': 'ghost',
} as const

const RESTING: Record<ButtonPlace, ButtonTone> = {
  page: 'outline',
  row: 'ghost',
  header: 'outline',
  ribbon: 'ghost',
  foot: 'ghost',
  side: 'ghost',
  'player-laptop': 'ghost',
  'player-phone': 'ghost',
}

const LIP_ROOM = 'pb-0.75'

export const CHOSEN = 'chosen-look hover:bg-chosen active:bg-chosen aria-expanded:bg-chosen'

const PRESSED: Record<Exclude<PressedTone, 'blue'>, string> = {
  green:
    'border-transparent [--lip:transparent] bg-tint-green text-success hover:bg-tint-green active:bg-tint-green',
  red: 'text-heart hover:text-heart [&_svg]:fill-current',
}

const BARE_IN_PHONE_SCREEN_BAR =
  'large-text:in-screen-bar:text-[4.5vw] max-lg:in-screen-bar:border-transparent max-lg:in-screen-bar:bg-transparent max-lg:in-screen-bar:[--lip:transparent]'

const ON_THE_PLAYER_BAR =
  'text-inverse-foreground hover:bg-inverse-foreground/10 active:bg-inverse-foreground/20 aria-expanded:bg-inverse-foreground/20'

const GHOST: Partial<Record<ButtonPlace, string>> = {
  row: 'text-muted-foreground hover:text-foreground focus-visible:-outline-offset-3',
  'player-laptop': ON_THE_PLAYER_BAR,
  'player-phone': ON_THE_PLAYER_BAR,
}

const LOSS =
  'text-destructive-text hover:bg-destructive-soft active:bg-destructive-soft aria-expanded:bg-destructive-soft'

const LINK = 'relative px-0 before:absolute before:inset-y-0 before:-inset-x-2 before:content-[""]'

const OFF = 'cursor-not-allowed disabled:opacity-100'

function offLook(place: ButtonPlace, solid: boolean): string {
  if (inPlayerBar(place))
    return cn(
      OFF,
      'text-inverse-foreground/50',
      solid
        ? 'bg-inverse-foreground/10 hover:bg-inverse-foreground/10 active:bg-inverse-foreground/10'
        : 'hover:bg-transparent active:bg-transparent',
    )
  return solid
    ? cn(OFF, 'bg-muted text-muted-foreground hover:bg-muted active:bg-muted')
    : cn(
        OFF,
        'text-muted-foreground/50 hover:bg-transparent hover:text-muted-foreground/50 active:bg-transparent',
      )
}

export function buttonFace({
  place,
  tone,
  fill,
  words,
  pressed,
  pressedTone,
  off,
}: {
  place: ButtonPlace
  tone: ButtonTone | undefined
  fill: string | undefined
  words: boolean
  pressed: boolean
  pressedTone: PressedTone
  off: boolean
}) {
  const shown = tone ?? (place === 'page' && words ? 'primary' : RESTING[place])
  const lip = fill !== undefined || ['primary', 'outline', 'destructive'].includes(shown)
  const room = lip && LIP_ROOM
  if (pressed && pressedTone === 'blue')
    return { variant: 'ghost', className: cn(CHOSEN, room, off && cn(OFF, 'opacity-50!')) } as const
  if (off)
    return {
      variant: 'ghost',
      className: cn(offLook(place, lip || shown === 'quiet'), room),
    } as const
  if (fill !== undefined) return { variant: 'ghost', className: fill } as const
  return {
    variant: VARIANTS[shown],
    className: cn(
      shown === 'outline' && BARE_IN_PHONE_SCREEN_BAR,
      shown === 'ghost' && GHOST[place],
      shown === 'link' && words && LINK,
      shown === 'destructive-ghost' && LOSS,
      pressed && pressedTone !== 'blue' && PRESSED[pressedTone],
    ),
  } as const
}

const STACKED =
  "h-14 min-w-0 flex-col gap-1 px-1 text-xs font-medium large-text:text-[3.5vw] [&_svg:not([class*='size-'])]:size-5.5"

const PLAYER_WORDS = 'gap-2 px-3 text-sm tabular-nums'

const WRAPS =
  'h-auto min-h-11 max-w-full py-2 whitespace-normal min-w-0 shrink text-start text-balance hyphens-long-words wrap-break-word'

const WIDE = 'h-auto min-h-12 w-full py-2 text-center leading-snug text-balance whitespace-normal'

export function buttonShape({
  place,
  main,
  words,
  wide,
  wraps,
}: {
  place: ButtonPlace
  main: boolean
  words: boolean
  wide: boolean
  wraps: boolean
}): string {
  switch (place) {
    case 'header':
      return words ? "px-4 [&_svg:not([class*='size-'])]:size-5" : ''
    case 'ribbon':
      return cn(
        "font-medium [&_svg:not([class*='size-'])]:size-4.5",
        COARSE_REACH,
        words ? 'h-9 gap-1.5 px-2.5 text-sm' : 'size-9',
      )
    case 'foot':
      return main
        ? 'h-14 min-w-0 flex-[2_1_auto] gap-2 narrow-phone:gap-1 px-3 narrow-phone:px-1 text-lg small-phone:text-base narrow-phone:text-sm large-text:text-[4.25vw] large-text:[&_svg]:hidden'
        : cn(STACKED, 'w-auto min-w-16 small-phone:min-w-14 flex-[1_0_auto]')
    case 'side':
      return main
        ? 'h-auto min-h-14 w-full shrink-0 flex-col gap-1 px-1 text-xs whitespace-normal'
        : cn(STACKED, 'h-auto min-h-11 max-h-14 w-full flex-1 px-0.5')
    case 'player-laptop':
      return cn(
        "relative [&_svg:not([class*='size-'])]:size-5",
        COARSE_REACH,
        words ? cn('h-10', PLAYER_WORDS) : 'size-10',
      )
    case 'player-phone':
      return cn(
        "[&_svg:not([class*='size-'])]:size-6",
        words ? cn('h-11', PLAYER_WORDS) : 'h-11 w-11 min-w-6 shrink',
      )
    default:
      return cn(!words && "[&_svg:not([class*='size-'])]:size-5.5", wraps && WRAPS, wide && WIDE)
  }
}
