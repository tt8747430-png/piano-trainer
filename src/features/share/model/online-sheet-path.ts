import type { AppPath } from '@/shared/lib'

const CHORD_PLAYER: AppPath = '/practice/chord-player'

export const onlineSheetPath = (id: string) => `${CHORD_PLAYER}?link=${id}`
