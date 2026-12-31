import { useMemo, type ReactNode } from 'react'
import { printedSymbol, type StaffStep } from '@piano/music'
import { cn } from '../lib'
import type { ScoreLayout } from './score/layout'
import { ScoreView } from './ScoreView'
import { runScore } from './run-score'

const SPOT_ROOM = 4

export function RunStaff({
  chords,
  names,
  current = null,
  width,
  scale,
  marks,
}: {
  chords: readonly (readonly StaffStep[])[]
  names?: readonly string[]
  current?: number | null
  width: number
  scale: number
  marks?: readonly ReactNode[]
}) {
  const score = useMemo(() => runScore(chords), [chords])
  return (
    <div className={cn('mx-auto', names && 'pt-7', marks && 'pb-8')} style={{ width }}>
      <ScoreView score={score} scale={scale} fill={width} uncrowded>
        {(layout) => {
          const spot = current === null ? null : headsAt(layout, current)
          return (
            <>
              {spot ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute rounded-full bg-tint-yellow"
                  style={{
                    left: spot.left - SPOT_ROOM,
                    top: spot.top - SPOT_ROOM,
                    width: spot.right - spot.left + 2 * SPOT_ROOM,
                    height: spot.bottom - spot.top + 2 * SPOT_ROOM,
                  }}
                />
              ) : null}
              {names ? (
                <ul className="absolute inset-x-0 bottom-full h-7">
                  {names.map((name, bar) => (
                    <AtChord key={bar} at={headsAt(layout, bar)} current={bar === current}>
                      <span className="font-score text-base/tight landscape-phone:text-sm font-semibold text-ground-ink">
                        {printedSymbol(name)}
                      </span>
                    </AtChord>
                  ))}
                </ul>
              ) : null}
              {marks ? (
                <ul className="absolute inset-x-0 h-8" style={{ top: layout.height }}>
                  {marks.map((mark, bar) => (
                    <AtChord key={bar} at={headsAt(layout, bar)}>
                      {mark}
                    </AtChord>
                  ))}
                </ul>
              ) : null}
            </>
          )
        }}
      </ScoreView>
    </div>
  )
}

function headsAt({ measures, onsets, heads = [] }: ScoreLayout, bar: number) {
  const start = measures[bar]?.startTick
  const struck = heads.filter(({ tick }) => tick === start)
  const chord = onsets.find(({ tick }) => tick === start)
  if (!chord || struck.length === 0) return null
  return {
    start: chord.x,
    left: Math.min(...struck.map((head) => head.left)),
    right: Math.max(...struck.map((head) => head.right)),
    top: Math.min(...struck.map((head) => head.top)),
    bottom: Math.max(...struck.map((head) => head.bottom)),
  }
}

function AtChord({
  at,
  current = false,
  children,
}: {
  at: ReturnType<typeof headsAt>
  current?: boolean
  children: ReactNode
}) {
  if (!at) return null
  return (
    <li
      aria-current={current || undefined}
      className="absolute flex -translate-x-1/2 justify-center text-xs leading-tight whitespace-nowrap"
      style={{ left: (at.start + at.right) / 2 }}
    >
      {children}
    </li>
  )
}
