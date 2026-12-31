import { scrollerOf } from './lib/keep-in-sight'
import type { Anchor } from './pressed-anchor'

export const CENTRED_WIDTH = 352

interface Region {
  readonly left: number
  readonly right: number
}

function insideOf(box: Element): Region {
  const { left, right } = box.getBoundingClientRect()
  const { paddingLeft, paddingRight } = getComputedStyle(box)
  return { left: left + parseFloat(paddingLeft), right: right - parseFloat(paddingRight) }
}

function regionOf(anchor: Anchor): Region {
  const control = anchor instanceof Element ? anchor : anchor.contextElement
  const scroller = scrollerOf(control)
  const dialog = control.closest('[role=dialog]')
  const region = scroller && dialog?.contains(scroller) !== false ? scroller : dialog
  if (region) return region.getBoundingClientRect()
  const page = control.closest('main')
  return page ? insideOf(page) : { left: 0, right: window.innerWidth }
}

export function alignBy(anchor: Anchor, centred?: number): 'start' | 'center' | 'end' {
  const { left, right } = anchor.getBoundingClientRect()
  const region = regionOf(anchor)
  const middle = (left + right) / 2
  if (
    centred !== undefined &&
    middle - centred / 2 >= region.left &&
    middle + centred / 2 <= region.right
  )
    return 'center'
  return middle < (region.left + region.right) / 2 ? 'start' : 'end'
}
