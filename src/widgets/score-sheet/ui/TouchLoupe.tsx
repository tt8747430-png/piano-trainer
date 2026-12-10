import { useLayoutEffect, useRef } from 'react'

export interface LoupeAt {
  readonly sheet: HTMLElement
  readonly x: number
  readonly y: number
  readonly finger: { readonly x: number; readonly y: number }
  readonly step: number
}

const SIZE = 112
const LIFT = 72
const MAGNIFY = 2
const EDGE = 8

export function TouchLoupe({ at }: { at: LoupeAt }) {
  const lens = useRef<HTMLDivElement>(null)
  const { sheet, step } = at
  useLayoutEffect(() => {
    const drawn = sheet.querySelector('svg')
    if (!lens.current || !drawn) return
    lens.current.replaceChildren(drawn.cloneNode(true))
  }, [sheet, step])
  const above = at.finger.y - LIFT - SIZE >= EDGE
  const left = Math.min(Math.max(at.finger.x - SIZE / 2, EDGE), window.innerWidth - SIZE - EDGE)
  const top = above ? at.finger.y - LIFT - SIZE : at.finger.y + LIFT
  return (
    <div
      aria-hidden
      data-slot="touch-loupe"
      className="pointer-events-none fixed z-50 overflow-hidden rounded-pill bg-card shadow-[0_0_0_1px_var(--color-hairline),0_12px_32px_rgb(60_40_30/0.24)]"
      style={{ left, top, width: SIZE, height: SIZE }}
    >
      <div
        ref={lens}
        className="absolute top-0 left-0 origin-top-left"
        style={{
          transform: `translate(${SIZE / 2 - MAGNIFY * at.x}px, ${SIZE / 2 - MAGNIFY * at.y}px) scale(${MAGNIFY})`,
        }}
      />
    </div>
  )
}
