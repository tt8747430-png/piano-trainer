import { useState, type FocusEvent, type KeyboardEvent, type ReactElement } from 'react'

const EDGE = 1.2
const RING = 3

interface SectorButton {
  readonly d: string
  readonly name: string
  readonly pressed: boolean
  readonly onPress: () => void
  readonly onReach?: () => void
  readonly onLeave?: () => void
}

export function useWheelSectors() {
  const [reached, setReached] = useState<string | null>(null)
  const sectorProps = ({ d, name, pressed, onPress, onReach, onLeave }: SectorButton) => ({
    d,
    role: 'button',
    tabIndex: 0,
    'aria-label': name,
    'aria-pressed': pressed,
    strokeWidth: EDGE,
    onClick: onPress,
    onFocus: (event: FocusEvent<SVGPathElement>) => {
      if (!event.currentTarget.matches(':focus-visible')) return
      setReached(d)
      onReach?.()
    },
    onBlur: () => {
      setReached(null)
      onLeave?.()
    },
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      onPress()
    },
  })
  const ring: ReactElement | null = reached ? (
    <path
      d={reached}
      strokeWidth={RING}
      data-slot="wheel-focus"
      className="pointer-events-none fill-none stroke-(--focus-ring)"
    />
  ) : null
  return { sectorProps, ring }
}
