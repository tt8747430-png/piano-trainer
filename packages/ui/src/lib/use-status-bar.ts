import { useLayoutEffect } from 'react'
import { STATUS_BAR_HOOK } from './dom-hooks'

type StatusBarGround = 'bar' | 'page'

const grounds: { readonly ground: StatusBarGround }[] = []

function paint() {
  const top = grounds.at(-1)
  const root = document.documentElement
  if (top) root.setAttribute(STATUS_BAR_HOOK.attribute, top.ground)
  else root.removeAttribute(STATUS_BAR_HOOK.attribute)
}

export function useStatusBar(ground: StatusBarGround | null) {
  useLayoutEffect(() => {
    if (ground === null) return
    const own = { ground }
    grounds.push(own)
    paint()
    return () => {
      grounds.splice(grounds.indexOf(own), 1)
      paint()
    }
  }, [ground])
}
