import { useEffect, useRef, useState } from 'react'

const DRAWN_AT = 100
const SMALLEST_SIDE = 62
const ROOM = 1.35

function inkFrame(sign: string, family: string): string | null {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return null
  context.font = `${DRAWN_AT}px ${family}`
  const ink = context.measureText(sign)
  const left = -ink.actualBoundingBoxLeft
  const top = -ink.actualBoundingBoxAscent
  const width = ink.actualBoundingBoxRight - left
  const height = ink.actualBoundingBoxDescent - top
  const side = Math.max(width, height, SMALLEST_SIDE) * ROOM
  return `${left + (width - side) / 2} ${top + (height - side) / 2} ${side} ${side}`
}

export function FittedSign({ sign }: { sign: string }) {
  const drawing = useRef<SVGSVGElement>(null)
  const [frame, setFrame] = useState<string | null>(null)
  useEffect(() => {
    const svg = drawing.current
    if (!svg) return
    let here = true
    const family = getComputedStyle(svg).fontFamily
    const fit = () => {
      if (here) setFrame(inkFrame(sign, family))
    }
    document.fonts.load(`${DRAWN_AT}px ${family}`, sign).then(fit, fit)
    return () => {
      here = false
    }
  }, [sign])
  return (
    <svg
      ref={drawing}
      aria-hidden
      data-slot="fitted-sign"
      viewBox={frame ?? `0 0 ${DRAWN_AT} ${DRAWN_AT}`}
      className="size-full font-music"
    >
      {frame === null ? null : (
        <text fontSize={DRAWN_AT} fontWeight={400} className="fill-current">
          {sign}
        </text>
      )}
    </svg>
  )
}
