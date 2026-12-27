import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { elementIn, SLOT_HOOK } from '@/shared/lib'
import { useCanvasPin } from './canvas-reveal'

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
  if (!node.contains(end)) return node.cloneNode(true)
  const copy = node.cloneNode(node === end)
  if (node === end) return copy
  for (const child of node.children) {
    if (child instanceof SVGStyleElement) continue
    copy.appendChild(copyUpTo(end, child))
    if (child.contains(end) && child.matches('g.measure')) break
  }
  return copy
}

export function MagicMargin({ system }: { system: RefObject<HTMLDivElement | null> }) {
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
      box.replaceChildren(drawn)
    }
    copy()
    const watch = new MutationObserver((records) => {
      if (records.some((record) => !box.contains(record.target))) copy()
    })
    watch.observe(host, { childList: true, subtree: true })
    return () => watch.disconnect()
  }, [system])
  return (
    <div
      ref={margin}
      aria-hidden
      {...SLOT_HOOK.on('magic-margin')}
      className="pointer-events-none absolute inset-y-0 z-50 overflow-hidden border-r border-(--p-sky)/50 bg-card text-(--p-sky) shadow-[-16px_0_0_var(--card)] [&_svg]:[color:inherit] [&_:is(use,path,polygon,rect,ellipse,text,tspan)]:fill-current [&_[stroke]]:stroke-current"
      style={{
        left: 'max(0px, calc((var(--canvas-left, 0) - var(--system-left, 0)) * 1px))',
        opacity: `clamp(0, (var(--canvas-left, 0) - var(--system-left, 0)) / ${FADE}, 1)`,
      }}
    />
  )
}
