import { PLACE } from '@piano/ui'

export const NAV_ROW = `${PLACE} flex h-10 w-full pointer-coarse:h-11 items-center gap-3 px-3 text-sm`

export const NAV_HEAD = 'section-label px-3 pb-1'

const intoView = (link: HTMLAnchorElement | null) => link?.scrollIntoView({ block: 'nearest' })

export const navPage = (current: boolean) => ({
  className: `${NAV_ROW} scroll-my-3`,
  'data-active': current ? '' : undefined,
  ref: current ? intoView : undefined,
})
