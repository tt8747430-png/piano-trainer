import type { MouseEvent } from 'react'

export function keepFocus(event: MouseEvent<HTMLElement>) {
  const { target, currentTarget } = event
  if (!(target instanceof Element) || !currentTarget.contains(target)) return
  if (target.closest('[draggable=true]') === null) event.preventDefault()
}
