import { useRef } from 'react'
import type { StaffNote } from '@/entities/progress'
import { LANDSCAPE_PHONE, PHONE_UPRIGHT, useElementSize, useMediaQuery } from '@/shared/lib'
import { RunStaff } from '@/widgets/player'

const CLEF_PX = 40
const LARGE = 1.35
const PHONE_LINE = 4
const MOST = { phone: 76, side: 56, large: 104 }

export function RunChords({ chords }: { chords: readonly (readonly StaffNote[])[] }) {
  const box = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(box)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const upright = useMediaQuery(PHONE_UPRIGHT) && !onSide
  const scale = upright || onSide ? 1 : LARGE
  const lines =
    upright && chords.length > PHONE_LINE
      ? [chords.slice(0, PHONE_LINE), chords.slice(PHONE_LINE)]
      : [chords]
  const most = upright ? MOST.phone : onSide ? MOST.side : MOST.large
  const across = upright ? PHONE_LINE : chords.length
  const cell = Math.min(most, Math.floor((width / scale - CLEF_PX) / Math.max(1, across)))
  return (
    <div ref={box} className="flex min-h-20 w-full flex-col gap-4">
      {width > 0
        ? lines.map((line, i) => (
            <div key={i} style={{ zoom: scale }}>
              <RunStaff chords={line} cell={cell} end={i === lines.length - 1} />
            </div>
          ))
        : null}
    </div>
  )
}
