export const NAV_ROW =
  'flex h-10 w-full items-center gap-3 rounded-inner px-3 text-sm reacts data-active:chosen-look focus-visible:-outline-offset-3 data-active:font-semibold'

export const NAV_HEAD =
  'px-3 pb-1 font-sans text-sm leading-natural font-semibold text-muted-foreground'

const intoView = (link: HTMLAnchorElement | null) => link?.scrollIntoView({ block: 'nearest' })

export const navPage = (current: boolean) => ({
  className: `${NAV_ROW} scroll-my-3`,
  'data-active': current ? '' : undefined,
  ref: current ? intoView : undefined,
})
