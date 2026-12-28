import {
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
} from 'react'
import { cn } from '../lib/cn'

const EDGE = 1.2
const RING = 3

interface WheelSector {
  readonly d: string
  readonly name: string
  readonly pressed: boolean
  readonly fill: string
  readonly ink: string
  readonly tabStop?: boolean
  readonly onPress: () => void
  readonly onReach?: () => void
  readonly onLeave?: () => void
}

export function useWheelSectors() {
  const [reached, setReached] = useState<string | null>(null)
  const sector = ({
    d,
    name,
    pressed,
    fill,
    ink,
    tabStop = true,
    onPress,
    onReach,
    onLeave,
  }: WheelSector): ReactElement => (
    <g key={d}>
      <path d={d} strokeWidth={EDGE} className={cn('stroke-border', fill)} />
      <path
        d={d}
        role="button"
        tabIndex={tabStop ? 0 : -1}
        aria-label={name}
        aria-pressed={pressed}
        className={cn('cursor-pointer fill-(--reaction) outline-none reacts', ink)}
        onClick={onPress}
        onPointerEnter={(event: PointerEvent) => {
          if (event.pointerType === 'mouse') onReach?.()
        }}
        onFocus={(event: FocusEvent<SVGPathElement>) => {
          if (!event.currentTarget.matches(':focus-visible')) return
          setReached(d)
          onReach?.()
        }}
        onBlur={() => {
          setReached(null)
          onLeave?.()
        }}
        onKeyDown={(event: KeyboardEvent) => {
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          onPress()
        }}
      />
    </g>
  )
  const ring: ReactElement | null = reached ? (
    <path
      d={reached}
      strokeWidth={RING}
      data-slot="wheel-focus"
      className="pointer-events-none fill-none stroke-(--focus-ring)"
    />
  ) : null
  return { sector, ring }
}
