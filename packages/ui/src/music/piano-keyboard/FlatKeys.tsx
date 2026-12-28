import {
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from 'react'
import { useTranslation } from 'react-i18next'
import type { KeyRange, Midi } from '@piano/music'
import { MIDI_HOOK, OWN_TIP_HOOK } from '../../lib/dom-hooks'
import { elementsIn } from '../../lib/elements'
import { PIANO_LAYOUT, spanOf } from '../../lib/keyboard-layout'
import { Key } from './Key'
import type { KeysProps } from './keys-props'
import { useKeyPointers } from './use-key-pointers'
import { useKeyboardScroll } from './use-keyboard-scroll'
import { useKeySteps, usePianoKeys } from './use-piano-keys'

const MIN_WHITE_PX = 26
const WHITES_IN_VIEW = 36
const FIT_LENGTH = { least: 112, most: 132, perWhite: 3.6 } as const
const NARROWEST_SHOWN_PX = 16
const MAX_WHITE_PX = 52
const MOST_KEYS = 'var(--keys-most)'

const whiteWidth = (whitesInRange: number) =>
  `clamp(${MIN_WHITE_PX}px, max(100cqw / ${WHITES_IN_VIEW}, 100cqw / ${whitesInRange}), ${MAX_WHITE_PX}px)`

const narrowWidth = (whitesInRange: number, whitesAsked: number) =>
  `clamp(max(${NARROWEST_SHOWN_PX}px, min(${MIN_WHITE_PX}px, 100cqw / ${whitesAsked})), max(100cqw / ${WHITES_IN_VIEW}, 100cqw / ${whitesInRange}), ${MAX_WHITE_PX}px)`

export function FlatKeys({
  range,
  inView,
  narrow = false,
  namedKeys,
  fingers,
  letters,
  height,
  onKeyPress,
  onKeyRelease,
  ...states
}: KeysProps & { narrow?: boolean | undefined }) {
  const { t } = useTranslation('common')
  const place = useId()
  const scroller = useRef<HTMLDivElement>(null)
  const { tabStop, setTabStop, onKeyDown } = useKeySteps(scroller, range.from)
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
  const pointers = useKeyPointers({ scroller, onPress: press, onRelease: letGo })
  const { pointerDown } = pointers
  const onPointerPress = useCallback(
    (at: Midi, event: PointerEvent<HTMLElement>) => {
      setTabStop(at)
      pointerDown(at, event)
    },
    [pointerDown, setTabStop],
  )

  const down = useMemo(
    () =>
      pointers.pressed.size === 0
        ? states.down
        : new Set([...(states.down ?? []), ...pointers.pressed]),
    [states.down, pointers.pressed],
  )
  const asked = useWidestAsked(narrow ? inView : undefined, range)
  const white = asked > 0 ? narrowWidth(span.whites, asked) : whiteWidth(span.whites)
  useKeyboardScroll(scroller, PIANO_LAYOUT.keys, span, inView, white)
  const keys = usePianoKeys({ ...states, down }, { namedKeys, letters, fingers })
  const { click } = pointers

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
              : `clamp(min(${FIT_LENGTH.least}px, ${MOST_KEYS}), calc(${white} * ${FIT_LENGTH.perWhite}), min(${FIT_LENGTH.most}px, ${MOST_KEYS}))`,
        }}
      >
        {keys.map((key) => (
          <Key
            key={key.geometry.midi}
            {...key}
            tabStop={key.geometry.midi === tabStop}
            onPointerPress={onPointerPress}
            onClickPress={click}
            onFocusKey={setTabStop}
          />
        ))}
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
