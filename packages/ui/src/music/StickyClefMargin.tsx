import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { elementIn } from '../lib/elements'
import { SLOT_HOOK } from '../lib/dom-hooks'
import { useCanvasPin } from './canvas-reveal'
import { copyDrawing, withoutIds } from '../copy-drawing'

const CLEAR = 4
const FADE = 24
const LEAD_ENDS = 'g.meterSig, g.note, g.rest, g.mRest, g.chord, g.multiRest'

function offsetIn(element: HTMLElement, root: Element): number {
  let left = 0
  for (let at: HTMLElement | null = element; at && at !== root;) {
    left += at.offsetLeft
    const parent: Element | null = at.offsetParent
    at = parent instanceof HTMLElement ? parent : null
  }
  return left
}

function copyUpTo(end: Element, node: Element): Node {
  if (!node.contains(end) || node === end) return node.cloneNode(true)
  let past = false
  return copyDrawing(node, (child) => {
    if (past) return null
    past = child.contains(end) && child.matches('g.measure')
    return copyUpTo(end, child)
  })
}

const MUSIC = SLOT_HOOK.is('score')

const redrawsMusic = ({ target, addedNodes }: MutationRecord): boolean =>
  (target instanceof Element && target.closest(MUSIC) !== null) ||
  [...addedNodes].some(
    (node) =>
      node instanceof Element && (node.matches(MUSIC) || node.querySelector(MUSIC) !== null),
  )

export function StickyClefMargin({ system }: { system: RefObject<HTMLDivElement | null> }) {
  const margin = useRef<HTMLDivElement>(null)
  const pin = useCanvasPin()
  useLayoutEffect(() => (margin.current ? pin?.(margin.current) : undefined), [pin])
  useEffect(() => {
    const host = system.current
    const box = margin.current
    if (!host || !box) return
    const copy = () => {
      const svg = elementIn(host, `${SLOT_HOOK.is('score')} svg`, SVGSVGElement)
      const end = svg?.querySelector(LEAD_ENDS)
      if (!svg || !end) return
      const ratio = host.getBoundingClientRect().width / host.offsetWidth || 1
      const origin = host.getBoundingClientRect()
      const placed = svg.getBoundingClientRect()
      const lead = (end.getBoundingClientRect().left - origin.left) / ratio - CLEAR
      const drawn = copyUpTo(end, svg)
      if (!(drawn instanceof SVGSVGElement)) return
      drawn.style.position = 'absolute'
      drawn.style.left = `${(placed.left - origin.left) / ratio}px`
      drawn.style.top = `${(placed.top - origin.top) / ratio}px`
      drawn.style.width = `${placed.width / ratio}px`
      drawn.style.height = `${placed.height / ratio}px`
      const canvas = host.closest(`${SLOT_HOOK.is('page-canvas')} > div`)
      box.style.setProperty('--system-left', String(canvas ? offsetIn(host, canvas) : 0))
      box.style.width = `${Math.max(0, lead)}px`
      box.replaceChildren(withoutIds(drawn))
    }
    copy()
    const watch = new MutationObserver((records) => {
      if (records.some(redrawsMusic)) copy()
    })
    watch.observe(host, { childList: true, subtree: true })
    return () => watch.disconnect()
  }, [system])
  return (
    <div
      ref={margin}
      aria-hidden
      {...SLOT_HOOK.on('magic-margin')}
      className="pointer-events-none absolute inset-y-0 z-dock overflow-hidden border-r border-border bg-card text-link shadow-[-16px_0_0_var(--card)] [&_svg]:[color:inherit] [&_:is(use,path,polygon,rect,ellipse,text,tspan)]:fill-current [&_[stroke]]:stroke-current"
      style={{
        left: 'max(0px, calc((var(--canvas-left, 0) - var(--system-left, 0)) * 1px))',
        opacity: `clamp(0, (var(--canvas-left, 0) - var(--system-left, 0)) / ${FADE}, 1)`,
      }}
    />
  )
}
