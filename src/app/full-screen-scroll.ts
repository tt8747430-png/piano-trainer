import { dataHook } from '@piano/ui/lib'

const SCROLL_RESTORATION_HOOK = dataHook('scroll-restoration-id')
const FULL_SCREEN_SCROLL = 'full-screen'

export const FULL_SCREEN_SCROLLER = SCROLL_RESTORATION_HOOK.is(FULL_SCREEN_SCROLL)
export const FULL_SCREEN_SCROLL_MARK = SCROLL_RESTORATION_HOOK.on(FULL_SCREEN_SCROLL)
