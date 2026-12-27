import type { KeyRole } from '@/shared/lib/music'
import type { Paint } from '@piano/ui'

export const ROLE_PAINT: Readonly<Record<KeyRole, Paint>> = {
  home: 'sand',
  away: 'sky',
  tension: 'grass',
}
