import { useMemo } from 'react'
import {
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type KeyboardCodes,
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

export function useDragSensors(keys?: KeyboardCodes) {
  const keyboard = useMemo(
    () => ({
      coordinateGetter: sortableKeyboardCoordinates,
      ...(keys ? { keyboardCodes: keys } : {}),
    }),
    [keys],
  )
  return useSensors(
    useSensor(MouseSensor, MOUSE),
    useSensor(TouchSensor, TOUCH),
    useSensor(KeyboardSensor, keyboard),
  )
}
