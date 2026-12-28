import type { LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactElement } from 'react'
import { cn } from './lib/cn'
import { filled } from './filled'
import { PAINT, type Paint } from './paint'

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

function FittedSign({ sign }: { sign: string }) {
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

export type TilePicture = (props: { className?: string }) => ReactElement

const SIZES = {
  small: { tile: 'size-7.5 rounded-inner text-base', icon: 'size-4.5' },
  medium: { tile: 'size-9 rounded-control text-base', icon: 'size-5' },
  large: { tile: 'size-11 rounded-control text-lg', icon: 'size-6' },
  head: { tile: 'size-16 rounded-card text-3xl', icon: 'size-8' },
} as const

export function IconTile({
  icon: Icon,
  picture: Picture,
  numeral,
  sign,
  paint = 'plain',
  size = 'small',
  className,
}: {
  paint?: Paint
  size?: keyof typeof SIZES
  picture?: TilePicture | undefined
  className?: string | undefined
} & (
  | { icon: LucideIcon; numeral?: undefined; sign?: undefined }
  | { icon?: undefined; numeral: number; sign?: undefined }
  | { icon?: undefined; numeral?: undefined; sign: string }
)) {
  return (
    <span
      data-slot="icon-tile"
      aria-hidden
      className={cn(
        'grid shrink-0 place-items-center font-semibold large-text:hidden',
        SIZES[size].tile,
        PAINT[paint].full,
        PAINT[paint].onFull,
        'picture-edge',
        className,
      )}
    >
      {(size === 'large' || size === 'head') && Picture ? (
        <Picture className="size-full" />
      ) : Icon ? (
        <Icon className={cn(SIZES[size].icon, filled(Icon))} />
      ) : sign !== undefined ? (
        <FittedSign sign={sign} />
      ) : (
        numeral
      )}
    </span>
  )
}
