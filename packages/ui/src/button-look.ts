import type { ButtonPlace } from './button-place'
import { cn } from './lib/cn'
import { COARSE_REACH } from './lib/coarse-reach'

export type ButtonTone =
  | 'primary'
  | 'yellow'
  | 'outline'
  | 'quiet'
  | 'quiet-yellow'
  | 'ghost'
  | 'link'
  | 'destructive'
  | 'destructive-ghost'
export type ButtonSize = 'default' | 'large' | 'compact' | 'stacked'
export type PressedTone = 'blue' | 'green' | 'yellow'

const BAR_PLACES: ReadonlySet<ButtonPlace> = new Set(['header', 'foot', 'side'])

export const inPageToolbar = (place: ButtonPlace) => BAR_PLACES.has(place)
export const inPlayerBar = (place: ButtonPlace) =>
  place === 'player-laptop' || place === 'player-phone'

const VARIANTS = {
  primary: 'default',
  yellow: 'ghost',
  outline: 'outline',
  quiet: 'quiet',
  'quiet-yellow': 'quiet',
  ghost: 'ghost',
  link: 'link',
  destructive: 'destructive',
  'destructive-ghost': 'ghost',
} as const

const RESTING: Record<ButtonPlace, ButtonTone> = {
  page: 'outline',
  row: 'ghost',
  tile: 'ghost',
  header: 'outline',
  tools: 'ghost',
  foot: 'ghost',
  side: 'ghost',
  'score-bar': 'ghost',
  'player-laptop': 'ghost',
  'player-phone': 'ghost',
}

const LIP_ROOM = 'pb-0.75'

const CHOSEN = 'chosen-look'

const YELLOW = 'pressable bg-play text-ink [--lip:var(--play-lip)]'

const QUIET_YELLOW = 'bg-tint-yellow text-play-sign'

const PRESSED: Partial<Record<PressedTone, string>> = {
  green: 'border-transparent [--lip:transparent] bg-tint-green text-success',
}

const BARE_IN_PHONE_SCREEN_BAR =
  'large-text:in-screen-bar:text-[4.5vw] max-lg:in-screen-bar:border-transparent max-lg:in-screen-bar:bg-transparent max-lg:in-screen-bar:[--lip:transparent]'

const ON_THE_PLAYER_BAR = 'text-inverse-foreground'

const GHOST: Partial<Record<ButtonPlace, string>> = {
  row: 'text-muted-foreground hover:text-foreground focus-visible:-outline-offset-3',
  tile: 'bg-card',
  'player-laptop': ON_THE_PLAYER_BAR,
  'player-phone': ON_THE_PLAYER_BAR,
}

const LOSS = 'text-destructive-text'

const LINK = 'relative px-0 before:absolute before:inset-y-0 before:-inset-x-2 before:content-[""]'

const OFF = 'cursor-not-allowed disabled:opacity-100'

function offLook(place: ButtonPlace, solid: boolean): string {
  if (inPlayerBar(place))
    return cn(OFF, 'text-inverse-foreground/50', solid && 'bg-inverse-foreground/10')
  return solid
    ? cn(OFF, 'bg-muted text-muted-foreground')
    : cn(OFF, 'text-muted-foreground/50 hover:text-muted-foreground/50')
}

export function buttonFace({
  place,
  tone,
  words,
  pressed,
  pressedTone,
  off,
}: {
  place: ButtonPlace
  tone: ButtonTone | undefined
  words: boolean
  pressed: boolean
  pressedTone: PressedTone
  off: boolean
}) {
  const shown = tone ?? (place === 'page' && words ? 'primary' : RESTING[place])
  const lip = ['primary', 'yellow', 'outline', 'destructive'].includes(shown)
  const room = lip && LIP_ROOM
  if (pressed && pressedTone === 'blue')
    return { variant: 'ghost', className: cn(CHOSEN, room, off && cn(OFF, 'opacity-50!')) } as const
  if (off)
    return {
      variant: 'ghost',
      className: cn(offLook(place, lip || shown === 'quiet' || shown === 'quiet-yellow'), room),
    } as const
  if (shown === 'yellow' || (pressed && pressedTone === 'yellow'))
    return { variant: 'ghost', className: YELLOW } as const
  return {
    variant: VARIANTS[shown],
    className: cn(
      shown === 'outline' && BARE_IN_PHONE_SCREEN_BAR,
      shown === 'ghost' && GHOST[place],
      shown === 'quiet-yellow' && QUIET_YELLOW,
      shown === 'link' && words && LINK,
      shown === 'destructive-ghost' && LOSS,
      pressed && PRESSED[pressedTone],
    ),
  } as const
}

const STACKED =
  "h-14 min-w-0 flex-col gap-1 px-1 text-xs font-medium large-text:text-[3.5vw] [&_svg:not([class*='size-'])]:size-5.5"

const PLAYER_WORDS = 'gap-2 px-3 text-sm tabular-nums'

const WIDE = 'h-auto min-h-12 w-full py-2 leading-snug text-balance whitespace-normal'

const SIZED: Partial<Record<ButtonSize, string>> = {
  compact: 'min-w-11 px-2.5',
  stacked: 'h-auto min-h-13 min-w-0 flex-col gap-0 px-1 leading-natural',
}

export function buttonShape({
  place,
  main,
  words,
  wide,
  size,
}: {
  place: ButtonPlace
  main: boolean
  words: boolean
  size: ButtonSize
  wide: boolean
}): string {
  switch (place) {
    case 'header':
      return words ? "px-4 [&_svg:not([class*='size-'])]:size-5" : ''
    case 'tools':
      return cn(
        "font-medium [&_svg:not([class*='size-'])]:size-4.5",
        words
          ? 'h-10 gap-1.5 px-2.5 text-sm pointer-coarse:h-11'
          : 'size-10 pointer-coarse:size-11',
      )
    case 'foot':
      return main
        ? 'h-14 min-w-0 flex-[2_1_auto] gap-2 narrow-phone:gap-1 px-3 narrow-phone:px-1 text-lg small-phone:text-base narrow-phone:text-sm large-text:text-[4.25vw] large-text:nth-2:last:text-[5.5vw] large-text:nth-2:last:leading-tight large-text:nth-2:last:whitespace-normal large-text:only:text-[7vw] large-text:[&_svg]:hidden'
        : cn(
            STACKED,
            'h-auto min-h-14 w-auto max-w-32 min-w-16 small-phone:min-w-14 flex-[1_0_auto]',
          )
    case 'side':
      return main
        ? 'h-auto min-h-14 w-full shrink-0 flex-col gap-1 px-1 py-1.5 text-xs leading-tight whitespace-normal'
        : cn(STACKED, 'h-auto min-h-11 max-h-14 w-full flex-1 px-0.5')
    case 'tile':
      return cn(
        'h-auto min-h-11 w-full min-w-0 rounded-inner focus-visible:-outline-offset-3',
        !words && "[&_svg:not([class*='size-'])]:size-5.5",
      )
    case 'score-bar':
      return words
        ? 'narrow-phone:px-2.5'
        : "narrow-phone:w-10 [&_svg:not([class*='size-'])]:size-5.5"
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
      return cn(
        !words && "[&_svg:not([class*='size-'])]:size-5.5",
        wide && WIDE,
        words && SIZED[size],
      )
  }
}
