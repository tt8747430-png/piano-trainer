import { LoopHandle } from './LoopHandle'
import { ChordSymbol } from '@piano/ui/music'
import { useEffect, useMemo, useRef } from 'react'
import type { BarRange, CellBar, PlayedBeat } from '@/features/playback'
import {
  BAR_HOOK,
  cn,
  dataHook,
  elementIn,
  REDUCED_MOTION,
  useMediaQuery,
  useElementSize,
} from '@piano/ui/lib'
import { barUnder } from '@/shared/lib'
import type { Performance } from '@piano/music/arrangement'
import { opensOnPickup, type Tick } from '@piano/music'
import { firstBeats } from '../model/strip-place'
import { stripNames } from '../model/strip-names'

const REST = '\u{1D13D}'
const CELL_HOOK = dataHook<number>('cell')

export function BeatStrip({
  performance,
  bars,
  beat,
  loop,
  onBeat,
  onLoop,
  className,
}: {
  performance: Performance
  bars: readonly CellBar[]
  beat: PlayedBeat
  loop: BarRange | null
  onBeat: (at: Tick) => void
  onLoop?: (loop: BarRange) => void
  className?: string
}) {
  const firsts = useMemo(() => firstBeats(bars), [bars])
  const names = useMemo(() => stripNames(performance, bars), [performance, bars])
  const ticks = useMemo(
    () =>
      bars.flatMap(({ played, cells }) =>
        cells.map(({ from }) => (performance.bars[played]?.startTick ?? 0) + from),
      ),
    [performance, bars],
  )
  const sounding = (firsts[beat.bar] ?? 0) + beat.beat
  const still = useMediaQuery(REDUCED_MOTION)
  const strip = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(strip)
  const placed = useRef(false)
  useEffect(() => {
    const el = strip.current
    const cell = elementIn(el, CELL_HOOK.is(sounding), HTMLElement)
    if (!el || !cell) return
    const left = cell.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft
    el.scrollTo({
      left: Math.max(0, left - el.clientWidth / 3),
      behavior: still || !placed.current ? 'auto' : 'smooth',
    })
    placed.current = true
  }, [sounding, still, width])
  return (
    <div
      ref={strip}
      aria-hidden
      data-slot="beat-strip"
      className={cn(
        'overflow-x-auto overflow-y-hidden overscroll-x-contain px-[max(var(--gutter),(100%-var(--container-2xl))/2)] select-none scrollbar-none',
        className,
      )}
    >
      <div className="flex w-max gap-[3px]">
        {bars.map(({ played, cells }, index) => {
          const looped = loop !== null && played >= loop.first && played <= loop.last
          return (
            <div
              key={`${index}-${played}`}
              {...BAR_HOOK.on(played)}
              className="relative flex gap-[3px]"
            >
              {cells.map((_, at) => {
                const cell = (firsts[index] ?? 0) + at
                const named = names[index]?.[at]
                const now = cell === sounding
                return (
                  <button
                    key={at}
                    type="button"
                    tabIndex={-1}
                    {...CELL_HOOK.on(cell)}
                    data-sounding={now ? '' : undefined}
                    data-looped={looped ? '' : undefined}
                    onClick={() => onBeat(ticks[cell] ?? 0)}
                    className={cn(
                      'relative size-11 shrink-0 rounded-inner lg:size-13',
                      at === 0 && 'rounded-s-none border-l-3 border-foreground',
                      now
                        ? 'bg-play text-play-foreground'
                        : looped
                          ? 'bg-loop/20 text-foreground'
                          : 'bg-muted text-foreground hover:bg-border',
                    )}
                  >
                    {named?.rest ? (
                      <span
                        data-rest=""
                        className="absolute top-1/2 left-1.5 -translate-y-1/2 font-music text-2xl leading-none lg:left-2.5"
                      >
                        {REST}
                      </span>
                    ) : named && named.symbols.length > 0 ? (
                      <span
                        data-chords=""
                        className="absolute top-1/2 left-1.5 z-1 -translate-y-1/2 text-lg leading-none font-medium whitespace-nowrap lg:left-2.5 lg:text-2xl"
                      >
                        {named.symbols.map((symbol, i) => (
                          <span key={i}>
                            {i > 0 ? ' ' : ''}
                            <ChordSymbol symbol={symbol} />
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </button>
                )
              })}
              {loop && onLoop && played === loop.first ? (
                <LoopHandle
                  pointerOnly
                  end="start"
                  bar={loop.first}
                  bars={performance.bars}
                  pickup={opensOnPickup(performance.bars, performance.meter)}
                  min={0}
                  max={loop.last}
                  barAt={barUnder}
                  style={{ left: 0, top: 0, height: '100%' }}
                  onMove={(first) => onLoop({ first, last: loop.last })}
                />
              ) : null}
              {loop && onLoop && played === loop.last ? (
                <LoopHandle
                  pointerOnly
                  end="end"
                  bar={loop.last}
                  bars={performance.bars}
                  pickup={opensOnPickup(performance.bars, performance.meter)}
                  min={loop.first}
                  max={performance.bars.length - 1}
                  barAt={barUnder}
                  style={{ left: '100%', top: 0, height: '100%' }}
                  onMove={(last) => onLoop({ first: loop.first, last })}
                />
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
