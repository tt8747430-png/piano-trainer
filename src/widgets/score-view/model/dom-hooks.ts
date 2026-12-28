import { dataHook } from '@piano/ui/lib'

export const BEAT_HOOK = dataHook<number>('beat')
export const LOOP_SYSTEM_HOOK = dataHook('loop-system')
export const FIRST_BAR_HOOK = dataHook<number>('first')
export const BAR_ENDS_HOOK = dataHook('ends')
export const LYRIC_LINE_HOOK = dataHook<number>('line')
export const BEAT_NOW_HOOK = dataHook('beat-now')
