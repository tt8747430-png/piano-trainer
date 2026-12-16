import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { dataHook } from '@/shared/lib'
import { OWN_TIP_HOOK } from './dom-hooks'

const TIP_HOOK = dataHook('tip')
const PLACED_HOOK = dataHook('placed')

const CONTROL = 'button, a[href], [role="button"], [role="tab"], [role="menuitem"], [role="switch"]'
const NAME_FIRST_MS = 400
const HINT_FIRST_MS = 900
const STILL_WARM_MS = 400
const GAP = 8
const EDGE = 8

interface Shown {
  readonly text: string
  readonly control: Element
  readonly warm: boolean
  readonly id: number
}

function tipOf(control: Element): { text: string; name: boolean } | null {
  if (control.closest(OWN_TIP_HOOK.any)) return null
  const title = control.getAttribute('title')
  if (title) {
    control.setAttribute(TIP_HOOK.attribute, title)
    control.removeAttribute('title')
  }
  const hint = TIP_HOOK.read(control)
  const unnamed = !control.textContent?.trim()
  if (hint) return { text: hint, name: unnamed }
  const label = control.getAttribute('aria-label')
  return label && unnamed ? { text: label, name: true } : null
}

export function HoverTips() {
  const [shown, setShown] = useState<Shown | null>(null)
  const timer = useRef(0)
  const closedAt = useRef(0)
  const open = useRef<Element | null>(null)
  const tip = useRef<HTMLDivElement>(null)
  const count = useRef(0)

  useEffect(() => {
    const hide = () => {
      window.clearTimeout(timer.current)
      if (open.current) closedAt.current = performance.now()
      open.current = null
      setShown(null)
    }
    const consider = (control: Element | null) => {
      if (!control || control === open.current) return
      const found = tipOf(control)
      window.clearTimeout(timer.current)
      if (!found) {
        hide()
        return
      }
      const warm = open.current !== null || performance.now() - closedAt.current < STILL_WARM_MS
      const show = () => {
        open.current = control
        count.current += 1
        setShown({ text: found.text, control, warm, id: count.current })
      }
      if (warm) show()
      else timer.current = window.setTimeout(show, found.name ? NAME_FIRST_MS : HINT_FIRST_MS)
    }
    const over = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      if (!(event.target instanceof Element)) return
      consider(event.target.closest(CONTROL))
    }
    const out = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return
      const leaving = event.target.closest(CONTROL)
      const entering =
        event.relatedTarget instanceof Element ? event.relatedTarget.closest(CONTROL) : null
      if (leaving && leaving !== entering) hide()
    }
    const focus = (event: FocusEvent) => {
      if (event.target instanceof Element && event.target.matches(':focus-visible'))
        consider(event.target.closest(CONTROL))
    }
    document.addEventListener('pointerover', over)
    document.addEventListener('pointerout', out)
    document.addEventListener('pointerdown', hide, true)
    document.addEventListener('keydown', hide, true)
    document.addEventListener('scroll', hide, true)
    document.addEventListener('focusin', focus)
    document.addEventListener('focusout', hide)
    return () => {
      window.clearTimeout(timer.current)
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointerout', out)
      document.removeEventListener('pointerdown', hide, true)
      document.removeEventListener('keydown', hide, true)
      document.removeEventListener('scroll', hide, true)
      document.removeEventListener('focusin', focus)
      document.removeEventListener('focusout', hide)
    }
  }, [])

  useLayoutEffect(() => {
    const element = tip.current
    if (!shown || !element) return
    const box = shown.control.getBoundingClientRect()
    const own = element.getBoundingClientRect()
    const above = box.top - GAP - own.height >= EDGE
    const top = above ? box.top - GAP - own.height : box.bottom + GAP
    const centre = box.left + box.width / 2
    const left = Math.min(
      Math.max(centre - own.width / 2, EDGE),
      window.innerWidth - own.width - EDGE,
    )
    element.style.translate = `${left}px ${top}px`
    element.style.transformOrigin = `${centre - left}px ${above ? own.height : 0}px`
    element.setAttribute(PLACED_HOOK.attribute, '')
  }, [shown])

  if (!shown) return null
  return createPortal(
    <div
      key={shown.id}
      ref={tip}
      role="tooltip"
      className={
        shown.warm
          ? 'pointer-events-none invisible fixed top-0 left-0 z-layer max-w-xs rounded-tile bg-foreground px-2 py-1 font-sans text-xs/4 font-medium text-background data-placed:visible print:hidden'
          : 'pointer-events-none invisible fixed top-0 left-0 z-layer max-w-xs rounded-tile bg-foreground px-2 py-1 font-sans text-xs/4 font-medium text-background data-placed:visible data-placed:animate-in data-placed:fade-in-0 data-placed:zoom-in-[0.96] data-placed:duration-quick data-placed:ease-(--ease-out) motion-reduce:animate-none print:hidden'
      }
    >
      {shown.text}
    </div>,
    document.body,
  )
}
