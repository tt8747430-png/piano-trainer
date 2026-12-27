import { LazyScoreView } from '@piano/ui/music'
import { useMemo, type ReactNode } from 'react'
import type { StaffNote } from '@/entities/progress'
import { runScore } from '../model/run-music'

export function RunStaff({
  chords,
  width,
  scale,
  marks,
}: {
  chords: readonly (readonly StaffNote[])[]
  width: number
  scale: number
  marks?: readonly ReactNode[]
}) {
  const score = useMemo(() => runScore(chords), [chords])
  return (
    <div className={marks ? 'mx-auto pb-8' : 'mx-auto'} style={{ width }}>
      <LazyScoreView score={score} scale={scale} fill={width} uncrowded>
        {marks
          ? ({ measures, onsets, heads, height }) => (
              <ul className="absolute inset-x-0 h-8" style={{ top: height }}>
                {marks.map((mark, bar) => {
                  const start = measures[bar]?.startTick
                  const chord = onsets.find(({ tick }) => tick === start)
                  const head = heads?.find(({ tick }) => tick === start)
                  return chord && head ? (
                    <li
                      key={bar}
                      className="absolute flex -translate-x-1/2 justify-center text-xs leading-4 whitespace-nowrap"
                      style={{ left: (chord.x + head.right) / 2 }}
                    >
                      {mark}
                    </li>
                  ) : null
                })}
              </ul>
            )
          : undefined}
      </LazyScoreView>
    </div>
  )
}
