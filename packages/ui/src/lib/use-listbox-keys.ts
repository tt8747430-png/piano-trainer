import { useLayoutEffect, useRef, type KeyboardEvent, type RefObject } from 'react'
import { elementsIn } from './elements'

const ONE_SEARCH_WITHIN_MS = 500

const optionsOf = (list: HTMLElement): HTMLElement[] => [
  ...elementsIn(list, '[role="option"]', HTMLElement),
]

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
    const fresh = event.timeStamp - typed.current.at > ONE_SEARCH_WITHIN_MS
    const before = fresh ? '' : typed.current.text
    const letter = event.key.toLocaleLowerCase()
    const named = (text: string, searchFrom: number) =>
      [...all.slice(searchFrom), ...all.slice(0, searchFrom)].find((option) =>
        option.textContent.trim().toLocaleLowerCase().startsWith(text),
      )
    const spaceInName = letter === ' ' && before !== '' && named(before + letter, from)
    if (event.key === 'Enter' || (letter === ' ' && !spaceInName)) {
      event.preventDefault()
      all.find((option) => option === document.activeElement)?.click()
      return
    }
    if (event.key.length !== 1) return
    event.preventDefault()
    const text = before + letter
    typed.current = { text, at: event.timeStamp }
    const sameAgain = [...text].every((each) => each === letter)
    const next = sameAgain ? named(letter, from + 1) : undefined
    const found = named(text, fresh ? from + 1 : from) ?? next
    found?.focus()
  }

  const enter = () => {
    const all = list.current ? optionsOf(list.current) : []
    all.find((option) => option.tabIndex === 0)?.focus()
  }

  return { onFocus, onKeyDown, enter }
}
