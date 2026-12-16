import { dataHook } from '@/shared/lib'

export const BEAT_HOOK = dataHook<number>('beat')
export const LOOP_LINE_HOOK = dataHook('loop-line')
export const FIRST_BAR_HOOK = dataHook<number>('first')
export const BAR_ENDS_HOOK = dataHook('ends')
export const LYRIC_LINE_HOOK = dataHook<number>('line')
