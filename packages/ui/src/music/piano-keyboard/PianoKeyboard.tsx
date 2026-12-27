import {
  useCallback,
  useLayoutEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { useTranslation } from 'react-i18next'
import { elementIn, elementsIn } from '../../lib/elements'
import type { KeySize, NamedKeys, Swipe } from '../../lib/keyboard-choices'
import { PIANO_LAYOUT, spanOf } from '../../lib/keyboard-layout'
import { useListFormat } from '../../lib/format-list'
import { useNoteSpelling } from '../../lib/note-spelling'
import { midi, PIANO, type KeyRange, type Midi } from '@piano/music'
import { Key } from './Key'
import { keyDescription, keyLook, type KeyStates, type KeyStateWords } from './key-look'
import { useOctaveShift } from '../octave-shift'
import { useKeyNames } from './use-key-names'
import { useKeyPointers } from './use-key-pointers'
import { useKeyboardScroll } from './use-keyboard-scroll'
import { MIDI_HOOK, OWN_TIP_HOOK } from '../../dom-hooks'

const MIN_WHITE_PX = 26
const WHITES_IN_VIEW = 36
const FIT_LENGTH = { least: 112, most: 132, perWhite: 3.6 } as const
const NARROWEST_SHOWN_PX = 16
const MAX_WHITE_PX = 52
const LARGE_WHITE_PX = 56
const KEY_LENGTH = 4.4
const MIN_KEYS_PX = 56
const MOST_KEYS = 'var(--keys-most)'
const keysLength = (length: string, most: string) =>
  `clamp(min(${MIN_KEYS_PX}px, ${most}), ${length}, ${most})`

const WHITE_WIDTH: Readonly<Record<KeySize, (whitesInRange: number) => string>> = {
  fit: (whites) =>
    `clamp(${MIN_WHITE_PX}px, max(100cqw / ${WHITES_IN_VIEW}, 100cqw / ${whites}), ${MAX_WHITE_PX}px)`,
  large: () => `${LARGE_WHITE_PX}px`,
  piano: () => `calc(100cqw / ${PIANO_LAYOUT.whites})`,
}

const fitWidth = (whitesInRange: number, whitesAsked: number, narrowest: number) =>
  `clamp(max(${narrowest}px, min(${MIN_WHITE_PX}px, 100cqw / ${whitesAsked})), max(100cqw / ${WHITES_IN_VIEW}, 100cqw / ${whitesInRange}), ${MAX_WHITE_PX}px)`

const MOVES: Readonly<Partial<Record<string, (key: Midi) => Midi>>> = {
  ArrowLeft: (key) => midi(Math.max(PIANO.from, key - 1)),
  ArrowRight: (key) => midi(Math.min(PIANO.to, key + 1)),
  Home: () => PIANO.from,
  End: () => PIANO.to,
}

export function PianoKeyboard({
  range,
  inView,
  fitInView = false,
  keySize = 'fit',
  swipe = 'scroll',
  namedKeys = 'c',
  markNotes = true,
  letters,
  height,
  keyPlays,
  onKeyPress,
  onKeyRelease,
  ...states
}: KeyStates & {
  range: KeyRange
  inView?: KeyRange | undefined
  fitInView?: boolean | 'shown'
  keySize?: KeySize
  swipe?: Swipe
  namedKeys?: NamedKeys
  markNotes?: boolean
  letters?: ReadonlyMap<Midi, string> | undefined
  height?: number | undefined
  keyPlays?: ((key: Midi) => readonly Midi[]) | undefined
  onKeyPress: (key: Midi) => void
  onKeyRelease?: ((key: Midi) => void) | undefined
}) {
  const { t } = useTranslation('common')
  const shift = useOctaveShift()
  const spell = useNoteSpelling()
  const place = useId()
  const scroller = useRef<HTMLDivElement>(null)
  const keys = useRef<HTMLDivElement>(null)
  const names = useKeyNames()
  const list = useListFormat()
  const words = useMemo<KeyStateWords>(
    () => ({
      list,
      wrong: t('keyState.wrong'),
      missing: t('keyState.missing'),
      lit: t('keyState.lit'),
      roles: {
        root: t('role.root'),
        '3rd': t('role.3rd'),
        '5th': t('role.5th'),
        '7th': t('role.7th'),
        '9th': t('role.9th'),
        '11th': t('role.11th'),
        '13th': t('role.13th'),
      },
    }),
    [t, list],
  )
  const [tabStop, setTabStop] = useState<Midi>(range.from)
  const { from, to } = range
  const span = useMemo(() => spanOf(PIANO_LAYOUT.keys, { from, to }), [from, to])

  const latestPress = useRef(onKeyPress)
  const latestRelease = useRef(onKeyRelease)
  useLayoutEffect(() => {
    latestPress.current = onKeyPress
    latestRelease.current = onKeyRelease
  })
  const press = useCallback((key: Midi) => latestPress.current(key), [])
  const letGo = useCallback((key: Midi) => latestRelease.current?.(key), [])
  const pointers = useKeyPointers({ swipe, keys, scroller, onPress: press, onRelease: letGo })
  const { pointerDown } = pointers
  const onPointerPress = useCallback(
    (at: Midi, event: PointerEvent<HTMLElement>) => {
      setTabStop(at)
      pointerDown(at, event)
    },
    [pointerDown],
  )

  const down = useMemo(() => {
    if (pointers.pressed.size === 0) return states.down
    const pressed = keyPlays ? [...pointers.pressed].flatMap(keyPlays) : pointers.pressed
    return new Set([...(states.down ?? []), ...pressed])
  }, [states.down, pointers.pressed, keyPlays])
  const asked = useWidestAsked(fitInView ? inView : undefined, range)
  const white =
    keySize === 'fit' && asked > 0
      ? fitWidth(span.whites, asked, fitInView === 'shown' ? NARROWEST_SHOWN_PX : MIN_WHITE_PX)
      : WHITE_WIDTH[keySize](span.whites)
  useKeyboardScroll(scroller, PIANO_LAYOUT.keys, span, inView, keySize, white)

  const { marks, lit, selected, outlined, wrong } = states
  const { click } = pointers
  const keyButtons = useMemo(
    () =>
      PIANO_LAYOUT.keys.map((key) => {
        const look = keyLook(
          key.midi,
          { marks, lit, selected, outlined, wrong, down },
          { namedKeys, letters, markNotes, shift, spell },
        )
        return (
          <Key
            key={key.midi}
            geometry={key}
            name={names.get(key.midi) ?? ''}
            description={keyDescription(look, words)}
            look={look}
            chosen={selected?.has(key.midi)}
            tabStop={key.midi === tabStop}
            onPointerPress={onPointerPress}
            onClickPress={click}
            onFocusKey={setTabStop}
            slim={keySize === 'piano'}
          />
        )
      }),
    [
      marks,
      lit,
      selected,
      outlined,
      wrong,
      down,
      namedKeys,
      letters,
      markNotes,
      shift,
      spell,
      names,
      words,
      tabStop,
      onPointerPress,
      click,
      keySize,
    ],
  )

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = MOVES[event.key]?.(tabStop)
    if (next === undefined) return
    event.preventDefault()
    setTabStop(next)
    elementIn(scroller.current, MIDI_HOOK.is(next), HTMLButtonElement)?.focus()
  }

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return
    const view = scroller.current?.getBoundingClientRect()
    if (!view || !(event.target instanceof HTMLElement)) return
    const shown = (each: Element) => {
      const box = each.getBoundingClientRect()
      return box.left >= view.left && box.right <= view.right
    }
    if (shown(event.target)) return
    const first = elementsIn(event.currentTarget, MIDI_HOOK.any, HTMLElement).find(shown)
    first?.focus()
  }

  return (
    <div
      ref={scroller}
      data-slot="keys-scroller"
      data-scroll-restoration-id={place}
      className="@container flex overflow-x-auto overscroll-x-contain scrollbar-none focus-visible:-outline-offset-3"
    >
      <div
        ref={keys}
        role="group"
        {...OWN_TIP_HOOK.on('')}
        aria-label={t('keyboard')}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        {...pointers.group}
        className="relative shrink-0 touch-none bg-key-bed select-none"
        style={{
          width: `calc(${PIANO_LAYOUT.whites} * ${white})`,
          height:
            height !== undefined
              ? `${height}px`
              : keySize === 'fit'
                ? `clamp(min(${FIT_LENGTH.least}px, ${MOST_KEYS}), calc(${white} * ${FIT_LENGTH.perWhite}), min(${FIT_LENGTH.most}px, ${MOST_KEYS}))`
                : keysLength(`calc(${white} * ${KEY_LENGTH})`, MOST_KEYS),
        }}
      >
        {keyButtons}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-1 z-20 h-2 bg-linear-to-b from-key-shade to-transparent"
        />
        <span
          aria-hidden
          data-slot="key-felt"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 key-felt"
        />
      </div>
    </div>
  )
}

function useWidestAsked(inView: KeyRange | undefined, range: KeyRange): number {
  const whites = inView ? spanOf(PIANO_LAYOUT.keys, inView).whites : 0
  const of = `${range.from}-${range.to}`
  const [widest, setWidest] = useState({ of, whites })
  if (widest.of !== of || whites > widest.whites) {
    const next = { of, whites: widest.of === of ? Math.max(whites, widest.whites) : whites }
    setWidest(next)
    return next.whites
  }
  return widest.whites
}
