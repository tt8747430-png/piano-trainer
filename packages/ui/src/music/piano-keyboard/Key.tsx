import { memo, useId, type PointerEvent } from 'react'
import { cn } from '../../lib/cn'
import { BLACK_HEIGHT, type KeyGeometry } from '../../lib/keyboard-layout'
import type { Midi } from '@piano/music'
import { DecorativeText } from '../../DecorativeText'
import { isRinged, sameLook, type KeyLook } from './key-look'
import { inkOn, KEY_PAINT } from './key-paint'
import { MIDI_HOOK } from '../../lib/dom-hooks'

const FINGER = { rh: 'bg-hand-rh', lh: 'bg-hand-lh' } as const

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
}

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
}: KeyProps) {
  const { black } = geometry
  const descriptionId = useId()
  const fitted =
    look.label?.kind === 'mark' && look.label.text.length > 2
      ? fitToKey(look.label.text, black)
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
        'group absolute top-0 flex flex-col items-center justify-end overflow-hidden pb-2.5 transition-transform duration-press ease-out outline-none hover:brightness-95',
        black ? 'z-10 rounded-b-inner' : 'rounded-b-inner border-r border-key-bed',
        look.down ? 'translate-y-0.5' : null,
        isRinged(look) ? 'ring-3 ring-chosen-edge ring-inset' : null,
        look.fill === 'lh' ? 'outline-1 -outline-offset-1 outline-hand-lh' : null,
      )}
      style={{
        left: `${geometry.left}%`,
        width: `${geometry.width}%`,
        height: `${geometry.height}%`,
        color: inkOn(look.fill, look.down),
        backgroundColor: KEY_PAINT[look.fill][look.down ? 'down' : 'rest'],
      }}
    >
      <span
        aria-hidden
        className={cn(
          'absolute inset-x-0 bottom-0 origin-bottom transition-transform duration-press ease-out',
          black ? 'h-2.5' : 'h-2',
          look.fill === 'white' ? 'bg-ink/16' : look.fill === 'black' ? 'bg-paper/24' : 'bg-ink/64',
          look.down ? 'scale-y-25' : null,
        )}
      />
      <span
        aria-hidden
        className={cn(
          'absolute inset-x-1 bottom-2 hidden rounded-inner border-2 border-paper ring-2 ring-ink group-focus-visible:block',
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
        <DecorativeText
          text={look.letter}
          className="relative key-cap rounded-inner font-semibold"
        />
      ) : null}
      {look.finger ? (
        <DecorativeText
          text={String(look.finger.number)}
          className={cn(
            'relative grid shrink-0 place-items-center rounded-full text-xs font-semibold text-ink ring-1 ring-ink',
            black ? 'size-4' : 'mb-0.5 size-5',
            FINGER[look.finger.hand],
          )}
        />
      ) : null}
      {look.label ? (
        <span
          aria-hidden
          className={cn(
            'relative flex w-full flex-col items-center text-center leading-tight transition-opacity duration-quick ease-out',
            fitted ? '@container px-0 whitespace-pre-line' : 'px-0 whitespace-nowrap',
            look.state === 'before' && 'opacity-40',
          )}
        >
          <DecorativeText
            text={fitted ? fitted.text : look.label.text}
            style={fitted ? { fontSize: fitted.size } : undefined}
            className={cn(
              'tabular-nums',
              look.label.kind === 'name' && !look.down && look.fill === 'white'
                ? 'font-medium opacity-60'
                : 'font-semibold',
              look.label.kind === 'name' || look.finger
                ? 'text-xs large-text:text-[3.2vw]'
                : 'text-sm large-text:text-[3.6vw]',
            )}
          />
          {look.label.note ? (
            <DecorativeText
              text={look.label.note}
              className="text-xs font-semibold opacity-80 large-text:text-[3.2vw]"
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
    sameLook(a.look, b.look),
)
