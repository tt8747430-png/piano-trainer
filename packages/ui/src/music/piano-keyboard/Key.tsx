import { memo, useId, type PointerEvent } from 'react'
import { cn } from '../../lib/cn'
import { BLACK_HEIGHT, type KeyGeometry } from '../../lib/keyboard-layout'
import type { Midi } from '@piano/music'
import { Glyph } from '../../Glyph'
import { ROLE_BG } from '../role-classes'
import { sameLook, type KeyFill, type KeyLook } from './key-look'
import { MIDI_HOOK } from '../../dom-hooks'

const LABEL_INK = 'text-on-role'

const REST: Readonly<Record<KeyFill, string>> = {
  white: 'bg-key-white text-on-key-white',
  black: 'bg-key-black text-on-key-black',
  lit: cn('bg-(--key-down)', LABEL_INK),
  selected: cn('bg-(--key-down)', LABEL_INK),
  wrong: 'bg-destructive text-destructive-foreground',
  root: cn(ROLE_BG.root, LABEL_INK),
  '3rd': cn(ROLE_BG['3rd'], LABEL_INK),
  '5th': cn(ROLE_BG['5th'], LABEL_INK),
  '7th': cn(ROLE_BG['7th'], LABEL_INK),
  '9th': cn(ROLE_BG['9th'], LABEL_INK),
  '11th': cn(ROLE_BG['11th'], LABEL_INK),
  '13th': cn(ROLE_BG['13th'], LABEL_INK),
  rh: cn('bg-hand-rh-wash', LABEL_INK),
  lh: cn('bg-hand-lh-wash outline-1 -outline-offset-1 outline-hand-lh', LABEL_INK),
  staff: cn('bg-hand-staff-wash', LABEL_INK),
  tonic: 'bg-key-tonic text-on-key-tonic',
  scale: 'bg-key-scale text-on-key-scale',
}

const DOWN: Readonly<Record<KeyFill, string>> = {
  ...REST,
  white: 'bg-key-down text-on-key-down',
  black: 'bg-key-down text-on-key-down',
  rh: cn('bg-hand-rh', LABEL_INK),
  lh: cn('bg-hand-lh/50 outline-2 -outline-offset-2 outline-hand-lh', LABEL_INK),
  staff: cn('bg-hand-staff', LABEL_INK),
}

const FACE = {
  white: { rest: 'key-face-white', down: 'key-face-white-down' },
  black: { rest: 'key-face-black', down: 'key-face-black-down' },
} as const

interface KeyProps {
  readonly geometry: KeyGeometry
  readonly name: string
  readonly description: string
  readonly look: KeyLook
  readonly chosen: boolean | undefined
  readonly tabStop: boolean
  readonly onPointerPress: (key: Midi, event: PointerEvent<HTMLElement>) => void
  readonly onClickPress: (key: Midi, clickCount: number) => void
  readonly onFocusKey: (key: Midi) => void
  readonly slim: boolean
}

const MIDDLE_C = 60
const SLIM = {
  key: '@max-[39rem]:overflow-visible',
  label: 'z-1 @max-[39rem]:px-0 @max-[39rem]:whitespace-nowrap @max-[39rem]:wrap-normal',
  text: '@max-[39rem]:text-[0.5rem]',
  gone: '@max-[39rem]:hidden',
} as const

const LETTER_EM = 0.7

const BEFORE_ACCIDENTAL = /(?<=\p{L}{2})(?=[♯♭])/u

function fitToKey(text: string, stacked: boolean): { text: string; size: string } {
  const parts = text.split(BEFORE_ACCIDENTAL)
  const longest = Math.max(...parts.map((part) => part.length))
  return {
    text: parts.join(stacked ? '\n' : '\u200b'),
    size: `clamp(8px, calc(100cqi / ${longest * LETTER_EM}), 0.875rem)`,
  }
}

function KeyButton({
  geometry,
  name,
  description,
  look,
  chosen,
  tabStop,
  onPointerPress,
  onClickPress,
  onFocusKey,
  slim,
}: KeyProps) {
  const { black } = geometry
  const descriptionId = useId()
  const fitted =
    look.label?.kind === 'mark' && look.label.text.length > 2 && !look.label.caption
      ? fitToKey(look.label.text, black && !slim)
      : null
  return (
    <button
      type="button"
      {...MIDI_HOOK.on(geometry.midi)}
      data-down={look.down ? '' : undefined}
      aria-label={name}
      aria-describedby={description ? descriptionId : undefined}
      aria-pressed={chosen}
      tabIndex={tabStop ? 0 : -1}
      onPointerDown={(event) => onPointerPress(geometry.midi, event)}
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => onClickPress(geometry.midi, event.detail)}
      onFocus={() => onFocusKey(geometry.midi)}
      className={cn(
        'group absolute top-0 flex flex-col items-center justify-end overflow-hidden pb-2.5 transition duration-quick ease-out outline-none hover:brightness-95',
        black ? 'z-10 rounded-b-key-black' : 'rounded-b-key-white border-r border-key-bed',
        FACE[black ? 'black' : 'white'][look.down ? 'down' : 'rest'],
        (look.down ? DOWN : REST)[look.fill],
        look.down ? 'translate-y-0.5' : null,
        look.outlined ? 'ring-3 ring-ring ring-inset' : null,
        slim && !black ? SLIM.key : null,
      )}
      style={{
        left: `${geometry.left}%`,
        width: `${geometry.width}%`,
        height: `${geometry.height}%`,
      }}
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-x-0 bottom-0 origin-bottom transition-transform duration-quick ease-out',
          black ? 'h-2 key-front-black' : 'h-1.5 key-lip-white',
          look.down ? 'scale-y-33' : null,
        )}
      />
      <span
        aria-hidden
        className={cn(
          'absolute inset-x-1 bottom-2 hidden rounded-key-black border-2 border-key-focus-halo ring-2 ring-key-focus group-focus-visible:block',
          black ? 'top-1' : null,
        )}
        style={black ? undefined : { top: `calc(${BLACK_HEIGHT}% + 0.25rem)` }}
      />
      {description ? (
        <span id={descriptionId} className="sr-only">
          {description}
        </span>
      ) : null}
      {look.letter ? (
        <Glyph text={look.letter} className="relative key-cap rounded-key-black font-semibold" />
      ) : null}
      {look.label ? (
        <span
          aria-hidden
          className={cn(
            'relative flex w-full flex-col items-center text-center leading-tight transition-opacity duration-quick ease-out',
            fitted ? '@container px-0 whitespace-pre-line' : 'px-0 whitespace-nowrap',
            look.label.ghost && 'opacity-40',
            slim && SLIM.label,
            slim && look.label.kind === 'name' && geometry.midi !== MIDDLE_C && SLIM.gone,
          )}
        >
          {look.label.caption ? (
            <Glyph
              text={look.label.caption}
              className="text-xs font-semibold large-text:text-[3.2vw]"
            />
          ) : null}
          <Glyph
            text={fitted ? fitted.text : look.label.text}
            style={fitted ? { fontSize: fitted.size } : undefined}
            className={cn(
              'tabular-nums',
              look.label.kind === 'name' && !look.down && look.fill === 'white'
                ? 'font-medium opacity-60'
                : 'font-bold',
              look.label.kind === 'name' || look.label.caption
                ? 'text-xs large-text:text-[3.2vw]'
                : 'text-sm large-text:text-[3.6vw]',
              slim && SLIM.text,
            )}
          />
          {look.label.note ? (
            <Glyph
              text={look.label.note}
              className={cn(
                'text-xs font-semibold opacity-80 large-text:text-[3.2vw]',
                slim && SLIM.gone,
              )}
            />
          ) : null}
        </span>
      ) : null}
    </button>
  )
}

export const Key = memo(
  KeyButton,
  (a, b) =>
    a.geometry === b.geometry &&
    a.name === b.name &&
    a.description === b.description &&
    a.chosen === b.chosen &&
    a.tabStop === b.tabStop &&
    a.onPointerPress === b.onPointerPress &&
    a.onClickPress === b.onClickPress &&
    a.onFocusKey === b.onFocusKey &&
    a.slim === b.slim &&
    sameLook(a.look, b.look),
)
