import { LoopHandle } from './LoopHandle'
import { useEffect, useMemo, useRef } from 'react'
import type { BarRange, CellBar, PlayedBeat } from '@/features/playback'
import { cn, elementIn, REDUCED_MOTION, useMediaQuery, useElementSize } from '@piano/ui/lib'
import { barUnder } from '@/shared/lib'
import type { Performance } from '@piano/music/arrangement'
import { opensOnPickup, type Tick } from '@piano/music'
import { BEAT_NOW_HOOK } from '../model/dom-hooks'
import { stripNames } from '../model/strip-names'
import { BarButton } from './BarButton'

const BEAT_REM = 3.25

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
  const names = useMemo(() => stripNames(performance, bars), [performance, bars])
  const startOf = (played: number) => performance.bars[played]?.startTick ?? 0
  const still = useMediaQuery(REDUCED_MOTION)
  const strip = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(strip)
  const placed = useRef(false)
  useEffect(() => {
    const el = strip.current
    const cell = elementIn(el, BEAT_NOW_HOOK.any, HTMLElement)
    if (!el || !cell) return
    const left = cell.getBoundingClientRect().left - el.getBoundingClientRect().left + el.scrollLeft
    el.scrollTo({
      left: Math.max(0, left - el.clientWidth / 3),
      behavior: still || !placed.current ? 'auto' : 'smooth',
    })
    placed.current = true
  }, [beat.bar, beat.beat, still, width])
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
      <div className="flex w-max">
        {bars.map(({ played, cells }, index) => {
          const looped = loop !== null && played >= loop.first && played <= loop.last
          return (
            <div key={`${index}-${played}`} className="relative">
              <BarButton
                bar={played}
                number={null}
                symbols={[]}
                cells={(names[index] ?? []).map(({ symbols }) => symbols)}
                rest={names[index]?.[0]?.rest ?? false}
                sounding={played === beat.bar ? beat.beat : null}
                looped={looped}
                onTap={(at) => onBeat(startOf(played) + (cells[at]?.from ?? 0))}
                style={{ width: `${cells.length * BEAT_REM}rem` }}
              />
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
