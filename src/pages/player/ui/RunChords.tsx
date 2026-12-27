import { useMemo, useRef } from 'react'
import type { StaffNote } from '@/entities/progress'
import { LANDSCAPE_PHONE, PHONE_UPRIGHT, useMediaQuery } from '@piano/ui/lib'
import { useElementSize } from '@/shared/lib'
import { RunStaff } from '@/widgets/player'

const CLEF_PX = 40
const IN_LINE = 4
const MOST = { phone: 76, side: 56, large: 140 }
const SCALE = { phone: 0.8, side: 0.8, large: 1.08 }

export function RunChords({ chords }: { chords: readonly (readonly StaffNote[])[] }) {
  const box = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(box)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const upright = useMediaQuery(PHONE_UPRIGHT) && !onSide
  const lines = useMemo(
    () =>
      !onSide && chords.length > IN_LINE
        ? [chords.slice(0, IN_LINE), chords.slice(IN_LINE)]
        : [chords],
    [chords, onSide],
  )
  const size = upright ? 'phone' : onSide ? 'side' : 'large'
  const across = onSide ? chords.length : IN_LINE
  const chordWidth = Math.min(MOST[size], (width - CLEF_PX) / Math.max(1, across))
  return (
    <div ref={box} className="flex min-h-20 w-full flex-col gap-4">
      {width > 0
        ? lines.map((line, i) => (
            <RunStaff
              key={i}
              chords={line}
              width={Math.floor(CLEF_PX + chordWidth * line.length)}
              scale={SCALE[size]}
            />
          ))
        : null}
    </div>
  )
}
