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

const MOUSE = { activationConstraint: { distance: 8 } }
const TOUCH = { activationConstraint: { delay: 250, tolerance: 5 } }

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
