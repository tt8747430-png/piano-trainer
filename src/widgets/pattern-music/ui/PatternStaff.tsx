import { useMemo, useRef } from 'react'
import { notate } from '@/shared/lib/notation'
import { useElementSize } from '@/shared/lib'
import { TappableStaff } from '@/features/play-example'
import type { PatternSample } from '../model/pattern-sample'

const NOTE_TEMPO = 84

const UNITS_A_SCALE = 2540 / 7
const MOST_WIDTH = 560
const HEIGHT_A_WIDTH = 132 / 254

export function PatternStaff({ sample }: { sample: PatternSample }) {
  const score = useMemo(() => notate(sample.music), [sample.music])
  const box = useRef<HTMLDivElement>(null)
  const { width: room } = useElementSize(box)
  const width = Math.min(room, MOST_WIDTH)
  return (
    <div
      ref={box}
      className="flex items-center justify-center"
      style={{ minHeight: width * HEIGHT_A_WIDTH }}
    >
      {width > 0 ? (
        <TappableStaff
          music={sample.music}
          score={score}
          scale={width / UNITS_A_SCALE}
          fill={width}
          tempo={NOTE_TEMPO}
        />
      ) : null}
    </div>
  )
}
