import { useMemo } from 'react'
import {
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type KeyboardCodes,
  type KeyboardCoordinateGetter,
  type UniqueIdentifier,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'

const RELEASES = ['mouseup', 'touchend', 'touchcancel', 'blur'] as const

function keepEscape(): void {
  const released = new AbortController()
  const { signal } = released
  window.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') event.preventDefault()
    },
    { capture: true, signal },
  )
  for (const release of RELEASES)
    window.addEventListener(release, () => released.abort(), { signal })
}

const MOUSE = { activationConstraint: { distance: 8 }, onActivation: keepEscape }
const TOUCH = { activationConstraint: { delay: 250, tolerance: 5 }, onActivation: keepEscape }

type LandsOn = (active: UniqueIdentifier, over: UniqueIdentifier) => boolean

const stepsTo =
  (lands: LandsOn): KeyboardCoordinateGetter =>
  (event, args) => {
    const { active, droppableRects } = args.context
    if (!active) return undefined
    const stops = new Map([...droppableRects].filter(([id]) => lands(active.id, id)))
    return sortableKeyboardCoordinates(event, {
      ...args,
      context: { ...args.context, droppableRects: stops },
    })
  }

export function useDragSensors({ keys, lands }: { keys?: KeyboardCodes; lands?: LandsOn } = {}) {
  const keyboard = useMemo(
    () => ({
      coordinateGetter: lands ? stepsTo(lands) : sortableKeyboardCoordinates,
      ...(keys ? { keyboardCodes: keys } : {}),
    }),
    [keys, lands],
  )
  return useSensors(
    useSensor(MouseSensor, MOUSE),
    useSensor(TouchSensor, TOUCH),
    useSensor(KeyboardSensor, keyboard),
  )
}
