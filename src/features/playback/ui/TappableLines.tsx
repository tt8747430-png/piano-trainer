import { ShrinkToFit } from '@piano/ui'
import type { ShownKeys } from '@piano/ui/music'
import { useCallback, useState, type ComponentProps } from 'react'
import { fillsLine, STAFF_TEMPO, type StaffLine } from '../model/staff-lines'
import { TappableStaff } from './TappableStaff'

interface Measured {
  readonly lines: readonly StaffLine[]
  readonly widths: Readonly<Record<number, number>>
}

export function TappableLines({
  lines,
  voices,
  captions,
  shownAt,
  onShow,
}: {
  lines: readonly StaffLine[]
  voices?: ComponentProps<typeof TappableStaff>['voices']
  captions?: readonly (string | undefined)[]
  shownAt: (place: number) => ShownKeys | undefined
  onShow: (shown: ShownKeys) => void
}) {
  const [measured, setMeasured] = useState<Measured>({ lines, widths: {} })
  const widths = measured.lines === lines ? measured.widths : {}
  const measure = useCallback(
    (from: number, width: number) =>
      setMeasured((was) => {
        const known = was.lines === lines ? was.widths : {}
        return known[from] === undefined ? { lines, widths: { ...known, [from]: width } } : was
      }),
    [lines],
  )
  const full = lines.filter((line) => fillsLine(line, lines))
  const widest =
    full.length > 1 && full.every(({ from }) => widths[from] !== undefined)
      ? Math.max(...full.map(({ from }) => widths[from] ?? 0))
      : undefined
  return (
    <ShrinkToFit>
      <div className="flex flex-col items-start gap-2">
        {lines.map((line) => (
          <TappableStaff
            key={line.from}
            music={line.music}
            score={line.score}
            staff={line.staff}
            fill={full.includes(line) ? widest : undefined}
            firstBar={line.from + 1}
            tempo={STAFF_TEMPO}
            voices={voices}
            captions={captions?.slice(line.from, line.from + line.count)}
            barShown={(bar) => shownAt(line.from + bar)}
            onShow={onShow}
            onWidth={(width) => measure(line.from, width)}
          />
        ))}
      </div>
    </ShrinkToFit>
  )
}
