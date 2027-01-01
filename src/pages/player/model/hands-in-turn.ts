import type { Hands } from '@piano/music'

const AFTER = { rh: 'lh', lh: 'both', both: 'rh' } as const satisfies Record<Hands, Hands>

export const FIRST_TURN = 'rh'

export const nextTurn = (hands: Hands): Hands => AFTER[hands]
