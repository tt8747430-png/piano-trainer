import type { PropertiesPlace } from '@/entities/views'

export function takenByProperties({
  open,
  place,
  playsByKeys,
}: {
  readonly open: boolean
  readonly place: PropertiesPlace
  readonly playsByKeys: boolean
}): 'keys' | 'notations' | null {
  if (!open) return null
  if (place === 'right') return 'notations'
  return place === 'bottom' && !playsByKeys ? 'keys' : null
}
