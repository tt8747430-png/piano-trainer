import { SLOT_HOOK } from '../lib/dom-hooks'
import type { PageFollow } from '../lib/sheet-views'
import { REDUCED_MOTION } from '../lib/use-media-query'
import {
  aheadOf,
  PEEK_FROM,
  PEEK_WIDTH,
  TURN_ROOM,
  type PageTurner,
  type PeekPlace,
} from './page-turn'

const SLIDES = {
  above: ['0 -100%', '0 100%'],
  start: ['-100% 0', '100% 0'],
} as const
const SCROLL_MS = 450
const KEPT_UNTIL = 1 / 3

function pictureOf(line: HTMLElement): HTMLElement {
  const picture = document.createElement('div')
  picture.className = line.className
  picture.style.cssText = line.style.cssText
  for (const child of line.childNodes) picture.append(child.cloneNode(true))
  for (const shared of picture.querySelectorAll('style, defs')) shared.remove()
  for (const each of picture.querySelectorAll('*')) {
    for (const name of each.getAttributeNames())
      if (name.startsWith('data-') && name !== 'data-slot') each.removeAttribute(name)
  }
  return picture
}

const milliseconds = (time: string) =>
  Number.parseFloat(time) * (time.trim().endsWith('ms') ? 1 : 1000)

function timing(element: Element) {
  const style = getComputedStyle(element)
  return {
    duration: window.matchMedia(REDUCED_MOTION).matches
      ? 0
      : milliseconds(style.getPropertyValue('--duration-move')),
    easing: style.getPropertyValue('--ease-out') || 'ease-out',
    fill: 'both',
  } as const
}

interface TurnParts {
  readonly layer: HTMLElement
  readonly slip: HTMLElement
  readonly paper: HTMLElement
  readonly stage: HTMLElement
}

export function createPageTurner(
  view: HTMLElement,
  { layer, slip, paper, stage }: TurnParts,
  move?: (line: HTMLElement, by: number) => void,
  follow: PageFollow = 'turn',
): PageTurner {
  let shown: { readonly line: HTMLElement; readonly by: number } | null = null
  let peek: { readonly line: HTMLElement; readonly by: number; readonly over: HTMLElement } | null =
    null
  let passed = 0
  let timer = 0
  let scrolledAt = -Infinity
  let gliding = 0

  const clear = () => {
    window.clearTimeout(timer)
    cancelAnimationFrame(gliding)
    shown = null
    peek = null
    layer.hidden = true
    stage.replaceChildren()
  }
  const go = (line: HTMLElement, by: number, behavior: ScrollBehavior) => {
    if (move) move(line, by)
    else view.scrollBy({ top: by, behavior })
    if (!move && behavior === 'smooth') scrolledAt = performance.now()
  }
  const glide = (line: HTMLElement, by: number) => {
    if (!move || smooth() === 'instant') {
      go(line, by, smooth())
      return
    }
    const begun = performance.now()
    scrolledAt = begun
    let gone = 0
    const step = (now: number) => {
      const left = 1 - Math.min(1, Math.max(0, now - begun) / SCROLL_MS)
      const reached = by * (1 - left ** 3)
      move(line, reached - gone)
      gone = reached
      if (left > 0) gliding = requestAnimationFrame(step)
    }
    gliding = requestAnimationFrame(step)
  }
  const smooth = (): ScrollBehavior =>
    window.matchMedia(REDUCED_MOTION).matches ? 'instant' : 'smooth'
  const seen = () => {
    const box = view.getBoundingClientRect()
    const under = Number.parseFloat(getComputedStyle(view).scrollPaddingBottom) || 0
    return { top: box.top, bottom: box.bottom - under, left: box.left, right: box.right }
  }

  const show = (next: HTMLElement, by: number, at: PeekPlace, over: HTMLElement) => {
    const box = view.getBoundingClientRect()
    const line = next.getBoundingClientRect()
    const page = next.closest(SLOT_HOOK.is('sheet-page'))?.getBoundingClientRect() ?? box
    const left = Math.max(page.left, box.left)
    const right = Math.min(page.right, box.right)
    const lands = line.top - by - box.top
    const played = over.getBoundingClientRect()
    const above = at === 'above'
    const start = played.top - box.top
    const below = start > lands + line.height / 2
    const from =
      above || below
        ? Math.max(0, lands - TURN_ROOM)
        : Math.max(0, Math.min(lands, start) - TURN_ROOM)
    const foot = lands + line.height + TURN_ROOM
    const to = above ? start : below ? foot : Math.max(foot, played.bottom - box.top + TURN_ROOM)
    Object.assign(layer.style, {
      left: `${left}px`,
      top: `${box.top}px`,
      width: `${right - left}px`,
      height: `${box.height}px`,
    })
    slip.dataset['at'] = at
    Object.assign(slip.style, {
      top: `${from}px`,
      height: `${to - from}px`,
      width: above ? '100%' : `${line.left - left + line.width * PEEK_WIDTH}px`,
    })
    const picture = pictureOf(next)
    Object.assign(picture.style, {
      position: 'absolute',
      left: `${line.left - left}px`,
      top: `${lands - from}px`,
      width: `${next.offsetWidth}px`,
      margin: '0',
      transform: `scale(${line.width / next.offsetWidth})`,
      transformOrigin: '0 0',
    })
    stage.replaceChildren(picture)
    layer.hidden = false
    shown = { line: next, by }
    const time = timing(slip)
    const [outside, inside] = SLIDES[at]
    slip.animate([{ translate: outside }, { translate: '0 0' }], time)
    paper.animate([{ translate: inside }, { translate: '0 0' }], time)
  }

  const scrollTo = (line: HTMLElement) => {
    const box = seen()
    const at = line.getBoundingClientRect()
    const height = box.bottom - box.top
    const down = at.top - box.top
    if (down >= 0 && down <= height * KEPT_UNTIL && at.bottom <= box.bottom) return true
    clear()
    glide(line, down - Math.min(TURN_ROOM, height - at.height))
    return true
  }

  const showWhenPast = () => {
    if (!peek || shown || passed < PEEK_FROM) return
    if (peek.line.isConnected) show(peek.line, peek.by, 'start', peek.over)
  }

  if (follow === 'scroll')
    return { clear, open: scrollTo, prepare: () => undefined, pass: () => undefined }
  return {
    clear,
    open: (line) => {
      const ready = shown
      if (ready?.line === line) {
        go(line, ready.by, 'instant')
        clear()
        return true
      }
      const box = seen()
      const at = line.getBoundingClientRect()
      if (at.top >= box.top && at.bottom <= box.bottom) return true
      clear()
      const spare = box.bottom - box.top - at.height
      go(line, at.top - box.top - Math.min(TURN_ROOM, spare), smooth())
      return true
    },
    pass: (share) => {
      passed = share
      showWhenPast()
    },
    prepare: (line, next) => {
      window.clearTimeout(timer)
      peek = null
      passed = 0
      const look = () => {
        const box = seen()
        if (!line.isConnected || !next.isConnected) return
        const ahead = aheadOf({
          here: line.getBoundingClientRect(),
          next: next.getBoundingClientRect(),
          view: box,
          room: move
            ? { up: Infinity, down: Infinity }
            : {
                up: view.scrollTop,
                down: view.scrollHeight - view.clientHeight - view.scrollTop,
              },
        })
        if (shown) clear()
        if (ahead.kind === 'scroll') glide(line, ahead.by)
        if (ahead.kind === 'peek' && ahead.at === 'above') show(next, ahead.by, 'above', line)
        if (ahead.kind === 'peek' && ahead.at === 'start') {
          peek = { line: next, by: ahead.by, over: line }
          showWhenPast()
        }
      }
      const wait = shown ? 0 : Math.max(0, scrolledAt + SCROLL_MS - performance.now())
      if (wait > 0) timer = window.setTimeout(look, wait)
      else look()
    },
  }
}
