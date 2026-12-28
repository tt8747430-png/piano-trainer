import { copyDrawing, withoutIds } from '@piano/ui'
import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { elementIn, SLOT_HOOK, zoomOf } from '@piano/ui/lib'
import type { Shadow } from '../model/shadow-note'
import { ShadowNote } from './ShadowNote'

export interface LoupeAt {
  readonly sheet: HTMLElement
  readonly x: number
  readonly y: number
  readonly finger: { readonly x: number; readonly y: number }
  readonly shadow?: Shadow | null
}

const SIZE = 112
const LIFT = 72
const MAGNIFY = 2
const EDGE = 8

function copyNear(node: Element, from: number, to: number): Node | null {
  if (node.matches('g.measure')) {
    const { left, right } = node.getBoundingClientRect()
    return right < from || left > to ? null : node.cloneNode(true)
  }
  if (!node.querySelector('g.measure')) return node.cloneNode(true)
  return copyDrawing(node, (child) => copyNear(child, from, to))
}

export function TouchLoupe({ at }: { at: LoupeAt }) {
  const lens = useRef<HTMLDivElement>(null)
  const { sheet, x, y, finger, shadow } = at
  const zoom = zoomOf(sheet)
  useLayoutEffect(() => {
    const score = elementIn(sheet, SLOT_HOOK.is('score'), HTMLElement)
    if (!score) return
    const copy = () => {
      const middle = sheet.getBoundingClientRect().left + x * zoom
      const near = copyNear(score, middle - SIZE, middle + SIZE)
      if (near instanceof Element) lens.current?.replaceChildren(withoutIds(near))
    }
    copy()
    let frame = 0
    const watch = new MutationObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(copy)
    })
    watch.observe(score, { childList: true, subtree: true, attributeFilter: ['class'] })
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
    }
  }, [sheet, x, zoom])
  const above = finger.y - LIFT - SIZE >= EDGE
  const left = Math.min(Math.max(finger.x - SIZE / 2, EDGE), window.innerWidth - SIZE - EDGE)
  const top = above ? finger.y - LIFT - SIZE : finger.y + LIFT
  const scale = MAGNIFY * zoom
  return createPortal(
    <div
      aria-hidden
      data-slot="touch-loupe"
      className="pointer-events-none fixed z-layer overflow-hidden rounded-control bg-card layer-shadow"
      style={{ left, top, width: SIZE, height: SIZE }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{
          transform: `translate(${SIZE / 2 - scale * x}px, ${SIZE / 2 - scale * y}px) scale(${scale})`,
        }}
      >
        <div ref={lens} />
        {shadow ? <ShadowNote at={shadow} /> : null}
      </div>
    </div>,
    document.body,
  )
}
