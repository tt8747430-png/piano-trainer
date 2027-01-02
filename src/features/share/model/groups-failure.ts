import type { NetFailure } from '@/shared/api/network'

export const groupsFailure = (reason: NetFailure) =>
  reason === 'offline' ? 'groups.offline' : 'groups.failed'
