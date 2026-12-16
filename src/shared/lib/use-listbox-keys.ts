import { useLayoutEffect, useRef, type KeyboardEvent, type RefObject } from 'react'

// Letters typed within this time make one search, as in a native list.
const TYPEAHEAD_MS = 500

const optionsOf = (list: HTMLElement): HTMLElement[] => [
  ...list.querySelectorAll<HTMLElement>('[role="option"]'),
]

// A listbox's keys, as the WAI-ARIA listbox pattern has them: one Tab stop (the option last
// reached, else the chosen one, else the first); Up and Down move, Home and End go to the ends,
// and typed letters move to the next option whose name starts with them.
export function useListboxKeys(list: RefObject<HTMLElement | null>) {
  const reached = useRef<HTMLElement | null>(null)
  const typed = useRef({ text: '', at: 0 })

  useLayoutEffect(() => {
    const box = list.current
    if (!box) return
    const all = optionsOf(box)
    const stop =
      (reached.current && all.includes(reached.current) ? reached.current : undefined) ??
      all.find((option) => option.getAttribute('aria-selected') === 'true') ??
      all[0]
    for (const option of all) option.tabIndex = option === stop ? 0 : -1
  })

  const onFocus = (event: { target: EventTarget }) => {
    const box = list.current
    if (!box || !(event.target instanceof HTMLElement)) return
    const all = optionsOf(box)
    if (!all.includes(event.target)) return
    reached.current = event.target
    for (const option of all) option.tabIndex = option === event.target ? 0 : -1
  }

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const box = list.current
    if (!box || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
    const all = optionsOf(box)
    const from = Math.max(
      all.findIndex((option) => option === document.activeElement),
      0,
    )
    const move = {
      ArrowDown: Math.min(all.length - 1, from + 1),
      ArrowUp: Math.max(0, from - 1),
      Home: 0,
      End: all.length - 1,
    }[event.key]
    if (move !== undefined) {
      event.preventDefault()
      all[move]?.focus()
      return
    }
    if (event.key.length !== 1 || event.key === ' ') return
    const fresh = event.timeStamp - typed.current.at > TYPEAHEAD_MS
    const text = (fresh ? '' : typed.current.text) + event.key.toLocaleLowerCase()
    typed.current = { text, at: event.timeStamp }
    // A new search starts after the focused option; a longer one may stay on it.
    const start = from + (fresh ? 1 : 0)
    const order = [...all.slice(start), ...all.slice(0, start)]
    const name = (option: HTMLElement) => (option.textContent ?? '').trim().toLocaleLowerCase()
    order.find((option) => name(option).startsWith(text))?.focus()
  }

  return { onFocus, onKeyDown }
}
