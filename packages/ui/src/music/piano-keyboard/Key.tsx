import { memo, useId, type CSSProperties } from 'react'
import { cn } from '../../lib/cn'
import { BLACK_WIDTH, type KeyGeometry } from '../keyboard-layout'
import { DecorativeText } from '../../DecorativeText'
import { isRinged, RIGHT_MARK, sameLook, type KeyLook } from './key-look'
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
}

const LETTER_EM = 0.65
const LONGEST_NOTE_WORD = 4
const WORD = /\p{L}{2}/u
const NUMERAL = /^[♭♯]?[IVX]+$/
const NUMERAL_SIZE = 'clamp(8px, calc(100cqi / 1.75), 0.75rem)'

const BEFORE_ACCIDENTAL = /(?<=\p{L}{2})(?=[♯♭])/u

function fitToKey(
  text: string,
  black: boolean,
  largest: string,
  alone = false,
): { text: string; style: CSSProperties } | null {
  if (NUMERAL.test(text)) return { text, style: { fontSize: NUMERAL_SIZE } }
  const word = WORD.test(text)
  if (!word && text.length <= 2) return null
  const parts = text.split(BEFORE_ACCIDENTAL)
  const longest = Math.max(...parts.map((part) => part.length))
  const shared = word && !alone ? LONGEST_NOTE_WORD * (black ? BLACK_WIDTH : 1) : 0
  return {
    text: parts.join(black ? '\n' : '\u200b'),
    style: {
      fontSize: `clamp(8px, calc(100cqi / ${Math.max(longest, shared) * LETTER_EM}), ${largest})`,
      letterSpacing: longest < LONGEST_NOTE_WORD ? undefined : '-0.05em',
    },
  }
}

function KeyButton({ geometry, name, description, look, chosen, tabStop }: KeyProps) {
  const { black } = geometry
  const descriptionId = useId()
  const named = look.label?.kind === 'name'
  const fitted = look.label
    ? fitToKey(look.label.text, black, named ? '0.75rem' : '0.875rem', named)
    : null
  const under = look.label?.note ? fitToKey(look.label.note, black, '0.75rem') : null
  return (
    <button
      type="button"
      {...MIDI_HOOK.on(geometry.midi)}
      data-down={look.down ? '' : undefined}
      aria-label={name}
      aria-describedby={description ? descriptionId : undefined}
      aria-pressed={chosen}
      tabIndex={tabStop ? 0 : -1}
      className={cn(
        'absolute top-0 flex flex-col items-center justify-end pb-2.5 forced-color-adjust-none reacts transition-[translate,--reaction] duration-press ease-out focus-visible:-outline-offset-5 [:root:not([data-pointer])_&]:[--focus-ring:currentColor]',
        'rounded-t-none rounded-b-inner',
        black ? 'z-raised ring-1 ring-ink' : 'border-r border-key-bed',
        look.down ? 'translate-y-0.5' : null,
        isRinged(look) ? 'ring-3 ring-chosen-edge ring-inset' : null,
        look.fill === 'lh' ? 'ring-1 ring-hand-lh ring-inset' : null,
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
          'absolute inset-x-0 bottom-0 origin-bottom rounded-b-inner transition-transform duration-press ease-out',
          black ? 'h-2.5' : 'h-2',
          look.fill === 'white' ? 'bg-ink/16' : look.fill === 'black' ? 'bg-paper/24' : 'bg-ink/64',
          look.down ? 'scale-y-25' : null,
        )}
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
      {look.fill === 'right' ? (
        <DecorativeText
          text={RIGHT_MARK}
          className="relative text-sm leading-tight font-semibold large-text:text-[3.6vw]"
        />
      ) : null}
      {look.label ? (
        <span
          aria-hidden
          className={cn(
            'relative flex w-full flex-col items-center text-center leading-tight transition-opacity duration-quick ease-out',
            fitted || under ? '@container whitespace-pre' : 'whitespace-nowrap',
            look.state === 'before' && 'opacity-40',
          )}
        >
          <DecorativeText
            text={fitted ? fitted.text : look.label.text}
            style={fitted?.style}
            className={cn(
              'tabular-nums',
              look.label.kind === 'name' && !look.down && look.fill === 'white'
                ? 'font-medium opacity-60'
                : 'font-semibold',
              look.label.kind === 'name' || look.finger
                ? 'text-xs large-text:text-[3.2vw]'
                : 'text-sm large-text:text-[3.6vw]',
              black && (fitted || under) && 'leading-none',
            )}
          />
          {look.label.note ? (
            <DecorativeText
              text={under ? under.text : look.label.note}
              style={under?.style}
              className={cn(
                'text-xs font-semibold opacity-80 large-text:text-[3.2vw]',
                black && under && 'leading-none',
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
    sameLook(a.look, b.look),
)
