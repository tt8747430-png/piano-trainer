import {
  useId,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import { useTranslation } from 'react-i18next'
import type { KeyRange, Midi } from '@piano/music'
import { MIDI_HOOK, OWN_TIP_HOOK } from '../../lib/dom-hooks'
import { elementsIn } from '../../lib/elements'
import { PIANO_LAYOUT, spanOf } from '../keyboard-layout'
import { Key } from './Key'
import { leansFlat } from './key-look'
import { keyOf } from './key-of'
import type { FlatView, KeysProps } from './keys-props'
import { useKeyboardScroll } from './use-keyboard-scroll'
import { useKeySteps, usePianoKeys } from './use-piano-keys'
import { isMainPress, usePointedKeys } from './use-pointed-keys'
import { useSwipeScroll } from './use-swipe-scroll'

const ROOMY_WHITE_PX = 26
const WHITES_IN_VIEW = 36
const FIT_LENGTH = { least: 112, most: 132, perWhite: 3.6 } as const
const MAX_WHITE_PX = 52
const MOST_KEYS = 'var(--keys-most)'

const whiteWidth = (whitesInRange: number, whitesAsked: number, leastPx: number) =>
  `clamp(max(${leastPx}px, min(${ROOMY_WHITE_PX}px, 100cqw / ${whitesAsked})), max(100cqw / ${WHITES_IN_VIEW}, 100cqw / ${whitesInRange}), ${MAX_WHITE_PX}px)`

export function FlatKeys({
  fits,
  shows,
  leastKeyPx,
  namedKeys,
  hands,
  letters,
  height,
  onKeyPress,
  onKeyRelease,
  ...states
}: KeysProps & FlatView) {
  const { t } = useTranslation('common')
  const place = useId()
  const scroller = useRef<HTMLDivElement>(null)
  const steps = useKeySteps(scroller, fits)
  const { from, to } = fits
  const span = useMemo(() => spanOf(PIANO_LAYOUT.keys, { from, to }), [from, to])
  const pointed = usePointedKeys({ onPress: onKeyPress, onRelease: onKeyRelease })
  const swipe = useSwipeScroll(scroller)
  const awaitingClick = useRef(new Map<number, Midi>())

  const down = useMemo(
    () =>
      pointed.pressed.size === 0
        ? states.down
        : new Set([...(states.down ?? []), ...pointed.pressed]),
    [states.down, pointed.pressed],
  )
  const white = whiteWidth(span.whites, useWidestAsked(shows, fits), leastKeyPx)
  useKeyboardScroll(scroller, span, shows, white)
  const flats = useMemo(() => leansFlat(states.marks), [states.marks])
  const keys = usePianoKeys({ ...states, down }, { namedKeys, letters, hands, flats })

  const onPointerDown = (event: PointerEvent) => {
    const key = keyOf(event.target)
    if (key === null || !isMainPress(event)) return
    if (event.isPrimary) awaitingClick.current.clear()
    awaitingClick.current.set(event.pointerId, key)
    swipe.start(event)
    steps.stopAt(key)
    pointed.point(event.pointerId, key)
  }
  const onPointerMove = (event: PointerEvent) => {
    const isLifted = event.pointerType === 'mouse' && event.buttons === 0
    if (swipe.move(event) || isLifted) pointed.letGo(event.pointerId)
  }
  const onPointerEnd = (event: PointerEvent) => {
    if (event.type === 'pointercancel') awaitingClick.current.delete(event.pointerId)
    swipe.end(event)
    pointed.letGo(event.pointerId)
  }
  const onClick = (event: MouseEvent) => {
    const key = keyOf(event.target)
    if (key === null) return
    const [pointer] = [...awaitingClick.current].find(([, pressed]) => pressed === key) ?? []
    if (event.detail === 0 || pointer === undefined) pointed.tap(key)
    else awaitingClick.current.delete(pointer)
  }

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    steps.onFocus(event)
    if (event.currentTarget.contains(event.relatedTarget)) return
    const view = scroller.current?.getBoundingClientRect()
    if (!view || !(event.target instanceof HTMLElement)) return
    const isShown = (each: Element) => {
      const box = each.getBoundingClientRect()
      return box.left >= view.left && box.right <= view.right
    }
    if (isShown(event.target)) return
    const first = elementsIn(event.currentTarget, MIDI_HOOK.any, HTMLElement).find(isShown)
    first?.focus()
  }

  return (
    <div
      ref={scroller}
      data-slot="keys-scroller"
      data-scroll-restoration-id={place}
      className="@container flex bg-key-bed pb-(--keys-under,0px) overflow-x-auto overscroll-x-contain scrollbar-none focus-visible:-outline-offset-3"
    >
      <div
        role="group"
        {...OWN_TIP_HOOK.on('')}
        aria-label={t('keyboard')}
        onKeyDown={steps.onKeyDown}
        onFocus={onFocus}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerLeave={(event) => pointed.letGo(event.pointerId)}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onMouseDown={(event) => event.preventDefault()}
        onClick={onClick}
        onContextMenu={() => awaitingClick.current.clear()}
        className="relative isolate shrink-0 touch-none bg-key-bed select-none"
        style={{
          width: `calc(${PIANO_LAYOUT.whites} * ${white})`,
          height:
            height !== undefined
              ? `${height}px`
              : `clamp(min(${FIT_LENGTH.least}px, ${MOST_KEYS}), calc(${white} * ${FIT_LENGTH.perWhite}), min(${FIT_LENGTH.most}px, ${MOST_KEYS}))`,
        }}
      >
        {keys.map((key) => (
          <Key key={key.geometry.midi} {...key} tabStop={key.geometry.midi === steps.tabStop} />
        ))}
        <span
          aria-hidden
          data-slot="key-felt"
          className="pointer-events-none absolute inset-x-0 top-0 z-raised key-felt"
        />
      </div>
    </div>
  )
}

function useWidestAsked(shows: KeyRange | undefined, fits: KeyRange): number {
  const whites = shows ? spanOf(PIANO_LAYOUT.keys, shows).whites : 1
  const of = `${fits.from}-${fits.to}`
  const [widest, setWidest] = useState({ of, whites })
  if (widest.of !== of || whites > widest.whites) {
    const next = { of, whites: widest.of === of ? Math.max(whites, widest.whites) : whites }
    setWidest(next)
    return next.whites
  }
  return widest.whites
}
