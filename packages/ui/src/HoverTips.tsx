import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { dataHook } from './lib/data-hook'
import { HOLDS_HOOK, OWN_TIP_HOOK, POINTER_HOOK, WHY_OFF_HOOK } from './lib/dom-hooks'
import { swallowLift } from './lib/swallow-lift'
import { cn } from './lib/cn'
import { TIP_LOOK } from './tip-look'
import { tipPlace } from './tip-place'

const PLACED_HOOK = dataHook('placed')

const CONTROL =
  '[title]:not(iframe), button, a[href], [role="button"], [role="tab"], [role="menuitem"], [role="switch"]'
const FIRST_MS = 100
const HINT_FIRST_MS = 400
const STILL_WARM_MS = 400
const HOLD_MS = 450
const HOLD_SLIP_PX = 10

interface Shown {
  readonly text: string
  readonly control: Element
  readonly warm: boolean
  readonly id: number
}

const wordsOf = (text: string) =>
  text.toLocaleLowerCase().match(/[\p{L}\p{N}♭♮♯][\p{L}\p{N}\p{M}♭♮♯]*/gu) ?? []

function wordsSeen(control: Element): Set<string> {
  const seen = new Set<string>()
  const walk = document.createTreeWalker(control, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const holder = walk.currentNode.parentElement
    if (!holder?.checkVisibility() || holder.getBoundingClientRect().width <= 1) continue
    if (holder.clientWidth > 0 && holder.scrollWidth > holder.clientWidth) continue
    for (const word of wordsOf(walk.currentNode.textContent ?? '')) seen.add(word)
  }
  return seen
}

function repeats(hint: string, control: Element): boolean {
  const said = wordsOf(hint)
  if (said.length === 0) return false
  const seen = wordsSeen(control)
  return said.every((word) => seen.has(word))
}

interface HeldTitle {
  readonly control: Element
  readonly title: string
}

function holdTitle(control: Element, held: HeldTitle | null): HeldTitle | null {
  const title = control.getAttribute('title')
  if (title) {
    control.setAttribute('title', '')
    return { control, title }
  }
  return title === '' && held?.control === control ? held : null
}

function giveBackTitle({ control, title }: HeldTitle, description: string) {
  if (control.getAttribute('title') === '') control.setAttribute('title', title)
  if (control.getAttribute('aria-describedby') === description)
    control.removeAttribute('aria-describedby')
}

function describe(control: Element, title: string, description: HTMLElement | null) {
  if (!description) return
  description.textContent = title
  if (title !== control.getAttribute('aria-label') && !control.hasAttribute('aria-describedby'))
    control.setAttribute('aria-describedby', description.id)
}

const SIGN_LETTERS = 2

const onlySign = (control: Element): boolean =>
  [...wordsSeen(control)].every((word) => word.length <= SIGN_LETTERS)

function tipOf(control: Element, hint: string | undefined): { text: string; sign: boolean } | null {
  if (control.hasAttribute('data-popup-open')) return null
  const sign = onlySign(control)
  if (hint) return repeats(hint, control) ? null : { text: hint, sign }
  const label = control.getAttribute('aria-label')
  return label && !control.textContent.trim() ? { text: label, sign } : null
}

export function HoverTips() {
  const [shown, setShown] = useState<Shown | null>(null)
  const timer = useRef(0)
  const closedAt = useRef(0)
  const open = useRef<Element | null>(null)
  const held = useRef<HeldTitle | null>(null)
  const tip = useRef<HTMLDivElement>(null)
  const count = useRef(0)
  const hold = useRef<{ readonly x: number; readonly y: number; named: boolean } | null>(null)
  const pointer = useRef<{ readonly x: number; readonly y: number } | null>(null)
  const descriptionId = useId()
  const description = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const read = (control: Element) => {
      held.current = holdTitle(control, held.current)
      if (held.current) describe(control, held.current.title, description.current)
      return tipOf(control, held.current?.title)
    }
    const changes = new MutationObserver((records) => {
      if (!open.current) return
      if (!open.current.isConnected) return leave()
      if (!records.some((record) => record.type === 'attributes')) return
      const found = read(open.current)
      if (!found) return hide()
      setShown((was) => (was && was.text !== found.text ? { ...was, text: found.text } : was))
    })
    const hide = () => {
      window.clearTimeout(timer.current)
      changes.disconnect()
      if (open.current) closedAt.current = performance.now()
      open.current = null
      setShown(null)
    }
    const consider = (control: Element | null, tapped = false) => {
      if (!control || control === open.current) return
      if (control.closest(OWN_TIP_HOOK.any)) return
      if (held.current && held.current.control !== control)
        giveBackTitle(held.current, descriptionId)
      const found = read(control)
      window.clearTimeout(timer.current)
      if (!found) {
        hide()
        return
      }
      const warm = open.current !== null || performance.now() - closedAt.current < STILL_WARM_MS
      const show = () => {
        if (!control.isConnected) return leave()
        const now = read(control)
        if (!now) return hide()
        open.current = control
        changes.observe(document.body, { childList: true, subtree: true })
        changes.observe(control, { attributeFilter: ['title', 'aria-label'] })
        count.current += 1
        setShown({ text: now.text, control, warm, id: count.current })
      }
      if (tapped || warm) show()
      else timer.current = window.setTimeout(show, found.sign ? FIRST_MS : HINT_FIRST_MS)
    }
    const leave = () => {
      hide()
      if (held.current) giveBackTitle(held.current, descriptionId)
      held.current = null
    }
    const letGo = () => {
      if (!hold.current) return
      window.clearTimeout(timer.current)
      if (hold.current.named) leave()
      hold.current = null
    }
    const down = (event: PointerEvent) => {
      hide()
      hold.current = null
      if (event.pointerType === 'mouse' || !(event.target instanceof Element)) return
      const control = event.target.closest(CONTROL)
      if (!control || control.closest(HOLDS_HOOK.any)) return
      if (!tipOf(control, control.getAttribute('title') ?? undefined)?.sign) return
      const finger = { x: event.clientX, y: event.clientY, named: false }
      hold.current = finger
      timer.current = window.setTimeout(() => {
        pointer.current = null
        consider(control, true)
        if (open.current !== control) return
        finger.named = true
        swallowLift()
      }, HOLD_MS)
    }
    const slip = (event: PointerEvent) => {
      const from = hold.current
      if (!from || Math.hypot(event.clientX - from.x, event.clientY - from.y) <= HOLD_SLIP_PX)
        return
      letGo()
    }
    const menu = (event: MouseEvent) => {
      if (hold.current?.named) event.preventDefault()
    }
    const over = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.buttons !== 0) return
      if (!(event.target instanceof Element)) return
      consider(event.target.closest(CONTROL))
    }
    const move = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY }
      slip(event)
    }
    const tap = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' || !(event.target instanceof Element)) return
      letGo()
      consider(event.target.closest(WHY_OFF_HOOK.any), true)
    }
    const out = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      if (!(event.target instanceof Element)) return
      const leaving = event.target.closest(CONTROL)
      const entering =
        event.relatedTarget instanceof Element ? event.relatedTarget.closest(CONTROL) : null
      if (leaving && leaving !== entering) leave()
    }
    const focus = (event: FocusEvent) => {
      if (document.documentElement.matches(POINTER_HOOK.any)) return
      if (!(event.target instanceof Element) || !event.target.matches(':focus-visible')) return
      pointer.current = null
      consider(event.target.closest(CONTROL))
    }
    const blur = (event: FocusEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest(CONTROL) === held.current?.control
      )
        leave()
    }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerover', over)
    document.addEventListener('pointerup', tap)
    document.addEventListener('pointerout', out)
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('pointercancel', letGo)
    document.addEventListener('contextmenu', menu)
    document.addEventListener('keydown', hide, true)
    document.addEventListener('scroll', hide, true)
    document.addEventListener('focusin', focus)
    document.addEventListener('focusout', blur)
    return () => {
      window.clearTimeout(timer.current)
      changes.disconnect()
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.removeEventListener('pointerup', tap)
      document.removeEventListener('pointerout', out)
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('pointercancel', letGo)
      document.removeEventListener('contextmenu', menu)
      document.removeEventListener('keydown', hide, true)
      document.removeEventListener('scroll', hide, true)
      document.removeEventListener('focusin', focus)
      document.removeEventListener('focusout', blur)
    }
  }, [descriptionId])

  useLayoutEffect(() => {
    const element = tip.current
    if (!shown || !element) return
    const { left, top } = tipPlace({
      control: shown.control.getBoundingClientRect(),
      tip: element.getBoundingClientRect(),
      view: { width: window.innerWidth, height: window.innerHeight },
      pointer: pointer.current,
    })
    element.style.translate = `${left}px ${top}px`
    element.setAttribute(PLACED_HOOK.attribute, '')
  }, [shown])

  return (
    <>
      <span ref={description} id={descriptionId} hidden />
      {shown
        ? createPortal(
            <div
              key={shown.id}
              ref={tip}
              role="tooltip"
              className={cn(
                TIP_LOOK,
                'pointer-events-none invisible fixed top-0 left-0 data-placed:visible print:hidden',
                !shown.warm &&
                  'opacity-0 transition-opacity duration-press ease-out data-placed:opacity-100',
              )}
            >
              {shown.text}
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
