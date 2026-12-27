import type { Ref } from 'react'
import { staffTops } from './size'

export function StaffPlace({
  place,
  height,
  scale,
  count,
}: {
  place?: Ref<HTMLDivElement>
  height: number
  scale: number
  count: number
}) {
  const tops = staffTops(count)
  return (
    <div
      ref={place}
      style={{ height: height * scale }}
      className="relative text-hairline"
      aria-hidden
    >
      <svg className="absolute inset-0 size-full" preserveAspectRatio="none">
        {tops.flatMap((top) =>
          [0, 10, 20, 30, 40].map((line) => (
            <line
              key={top + line}
              x1="0"
              x2="100%"
              y1={(top + line) * scale}
              y2={(top + line) * scale}
              stroke="currentColor"
            />
          )),
        )}
      </svg>
    </div>
  )
}
