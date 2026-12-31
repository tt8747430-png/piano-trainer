import type { KeyRole } from '@piano/music'
import type { Paint } from '../paint'

export const ROLE_PAINT: Readonly<Record<KeyRole, Paint>> = {
  home: 'plain',
  away: 'sand',
  tension: 'lilac',
}
