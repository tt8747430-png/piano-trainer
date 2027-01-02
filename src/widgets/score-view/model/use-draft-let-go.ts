import { useState, useSyncExternalStore } from 'react'
import type { Draft } from '@/entities/piece'
import { onPointerLifted, pointerDown } from '@piano/ui/lib'

const sameBars = (one: Draft, other: Draft) =>
  one.sections === other.sections && one.staves.length === other.staves.length

export function useDraftLetGo(draft: Draft): Draft {
  const [letGo, setLetGo] = useState(draft)
  const holds = useSyncExternalStore(
    onPointerLifted,
    () => letGo !== draft && pointerDown() && sameBars(letGo, draft),
  )
  if (letGo !== draft && !holds) setLetGo(draft)
  return holds ? letGo : draft
}
