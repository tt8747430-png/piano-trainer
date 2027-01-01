import { KeyDiagram, ChordSymbol } from '@piano/ui/music'
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { usePieceInversions } from '@/features/preferences'
import { diagramChord } from '@/features/playback'
import {
  cn,
  elementIn,
  followPointer,
  REDUCED_MOTION,
  SLOT_HOOK,
  useMediaQuery,
  useElementSize,
} from '@piano/ui/lib'
import type { Performance } from '@piano/music/arrangement'
import { type Tick, DIAGRAM_KEYS } from '@piano/music'
import { AREA_HOOK } from '@piano/ui'
import { chordEvents, eventAt } from '../model/chord-events'

const SETTLE = 140
const FOLLOW = 700

export function ChordDiagramStrip({
  performance,
  at,
  onGo,
}: {
  performance: Performance
  at: Tick
  onGo: (at: Tick) => void
}) {
  const { t } = useTranslation('player')
  const chosen = usePieceInversions()?.chosen
  const still = useMediaQuery(REDUCED_MOTION)
  const events = useMemo(() => chordEvents(performance), [performance])
  const drawn = useMemo(
    () =>
      events.map((event) =>
        event.chord === null ? null : diagramChord(performance, event.chord, chosen),
      ),
    [events, performance, chosen],
  )
  const current = eventAt(events, at)
  const row = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(row)
  const following = useRef(false)
  const [held, setHeld] = useState(false)
  const placed = useRef(false)
  const settle = useRef(0)
  const pressed = useRef(false)
  const swiped = useRef(false)
  const sounding = useRef(current)
  useEffect(() => {
    sounding.current = current
  })

  useEffect(() => {
    const el = row.current
    const slot = elementIn(el, SLOT_HOOK.is('chord-slot'), HTMLElement)?.offsetWidth ?? 0
    if (!el || slot === 0 || held) return
    following.current = true
    el.scrollTo({ left: current * slot, behavior: still || !placed.current ? 'auto' : 'smooth' })
    placed.current = true
    const done = window.setTimeout(() => {
      following.current = false
    }, FOLLOW)
    return () => window.clearTimeout(done)
  }, [current, still, width, held])

  useEffect(() => () => window.clearTimeout(settle.current), [])

  const settleIn = () => {
    window.clearTimeout(settle.current)
    if (pressed.current) return
    settle.current = window.setTimeout(() => {
      setHeld(false)
      if (!swiped.current) return
      swiped.current = false
      const el = row.current
      const slot = elementIn(el, SLOT_HOOK.is('chord-slot'), HTMLElement)?.offsetWidth ?? 0
      if (!el || slot === 0) return
      const index = Math.round(el.scrollLeft / slot)
      const event = events[index]
      if (event && index !== sounding.current) onGo(event.at)
    }, SETTLE)
  }
  const onScroll = () => {
    if (following.current) return
    swiped.current = true
    settleIn()
  }
  const takeOver = () => {
    following.current = false
    setHeld(true)
    settleIn()
  }
  const hold = () => {
    pressed.current = true
    takeOver()
  }
  const letGo = () => {
    pressed.current = false
    settleIn()
  }
  const press = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    hold()
    followPointer(event, () => undefined, letGo)
  }

  return (
    <div
      ref={row}
      {...AREA_HOOK.on('chords')}
      role="group"
      aria-label={t('diagramsRow')}
      onScroll={onScroll}
      onPointerDown={press}
      onWheel={takeOver}
      onTouchStart={hold}
      onTouchEnd={letGo}
      onTouchCancel={letGo}
      className="-mx-gutter flex snap-x snap-mandatory scroll-px-gutter overflow-x-auto overflow-y-hidden overscroll-x-contain px-gutter scrollbar-none landscape-phone:mx-0 landscape-phone:scroll-px-0 landscape-phone:px-0"
    >
      {events.map((event, index) => {
        const chord = drawn[index] ?? null
        const now = index === current
        return (
          <button
            key={`${event.at}-${event.chord ?? 'none'}`}
            type="button"
            {...SLOT_HOOK.on('chord-slot')}
            aria-current={now || undefined}
            onClick={() => onGo(event.at)}
            className={cn(
              'flex shrink-0 basis-1/2 snap-start snap-always flex-col items-center gap-2 rounded-control py-1 transition-colors duration-move ease-out lg:gap-3',
              !now && 'text-muted-foreground',
            )}
          >
            <span
              className={cn(
                'block w-[min(9.625rem,calc(100%-2*var(--gutter)))] transition-opacity duration-move ease-out lg:w-[min(19rem,calc(100%-2*var(--gutter)))]',
                !now && 'opacity-60',
              )}
            >
              {chord ? (
                <KeyDiagram chord={chord} sounding={now} />
              ) : (
                <KeyDiagram keys={[]} range={DIAGRAM_KEYS} label={t('noChordShort')} />
              )}
            </span>
            <span
              aria-hidden
              className="text-lg leading-none font-medium whitespace-nowrap lg:text-2xl"
            >
              {chord ? <ChordSymbol symbol={chord.symbol} /> : t('noChordShort')}
            </span>
          </button>
        )
      })}
      <div aria-hidden className="shrink-0 basis-[calc(50%+var(--gutter))]" />
    </div>
  )
}
