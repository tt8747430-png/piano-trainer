import { useLayoutEffect, type KeyboardEvent, type RefObject } from 'react'

const tabsOf = (list: HTMLElement): HTMLElement[] => [
  ...list.querySelectorAll<HTMLElement>('[role="tab"]'),
]

// A tab list's keys, as the WAI-ARIA tabs pattern has them with manual activation: one Tab stop,
// the chosen tab; arrows along the list move focus, wrapping; Home and End go to the ends; Enter
// or Space, a button's own keys, choose.
export function useTabList(list: RefObject<HTMLElement | null>, vertical = false) {
  useLayoutEffect(() => {
    const box = list.current
    if (!box) return
    const all = tabsOf(box)
    const stop = all.find((tab) => tab.getAttribute('aria-selected') === 'true') ?? all[0]
    for (const tab of all) tab.tabIndex = tab === stop ? 0 : -1
  })

  return (event: KeyboardEvent<HTMLElement>) => {
    const box = list.current
    if (!box || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const all = tabsOf(box)
    const at = all.findIndex((tab) => tab === document.activeElement)
    if (at < 0) return
    const [back, forth] = vertical ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight']
    const to = {
      [forth]: (at + 1) % all.length,
      [back]: (at - 1 + all.length) % all.length,
      Home: 0,
      End: all.length - 1,
    }[event.key]
    if (to === undefined) return
    event.preventDefault()
    all[to]?.focus()
  }
}
