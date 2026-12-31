import { SLOT_HOOK } from '../lib/dom-hooks'
import { REDUCED_MOTION } from '../lib/use-media-query'
import {
  aheadOf,
  STRIP_PAD,
  TURN_ROOM,
  type PageFollowing,
  type PageTurner,
  type StripPlace,
} from './page-turn'

const ENTERS_FROM: Readonly<Record<StripPlace, string>> = { foot: '0 100%', head: '0 -100%' }
const SCROLL_MS = 450
const KEPT_UNTIL = 1 / 3
const NO_ROOM = { up: 0, down: 0 }

const DRAWN = `${SLOT_HOOK.is('line-labels')} > *, ${SLOT_HOOK.is('score')} g.system`

function drawnSpan(line: HTMLElement) {
  const marks = [...line.querySelectorAll(DRAWN)]
    .map((mark) => mark.getBoundingClientRect())
    .filter(({ height }) => height > 0)
  const { top, bottom } = line.getBoundingClientRect()
  if (marks.length === 0) return { top, bottom }
  return {
    top: Math.max(top, Math.min(...marks.map((mark) => mark.top))),
    bottom: Math.max(...marks.map((mark) => mark.bottom)),
  }
}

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

export function createPageTurner(
  view: HTMLElement,
  { layer, strip, stage }: Readonly<Record<'layer' | 'strip' | 'stage', HTMLElement>>,
  { follow, nextLine }: PageFollowing,
  move?: (line: HTMLElement, by: number) => void,
): PageTurner {
  let timer = 0
  let movedAt = -Infinity
  let gliding = 0
  let opened: HTMLElement | null = null
  let ahead: HTMLElement | null = null

  const hide = () => {
    window.clearTimeout(timer)
    cancelAnimationFrame(gliding)
    layer.hidden = true
    stage.replaceChildren()
  }
  const glide = (line: HTMLElement, by: number) => {
    const still = window.matchMedia(REDUCED_MOTION).matches
    if (!still) movedAt = performance.now()
    if (!move) {
      view.scrollBy({ top: by, behavior: still ? 'instant' : 'smooth' })
      return
    }
    if (still) {
      move(line, by)
      return
    }
    const begun = movedAt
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
  const seen = () => {
    const box = view.getBoundingClientRect()
    const under = Number.parseFloat(getComputedStyle(view).scrollPaddingBottom) || 0
    return { top: box.top, bottom: box.bottom - under, left: box.left, right: box.right }
  }
  const roomToMove = () => {
    if (follow !== 'turn') return NO_ROOM
    if (move) return { up: Infinity, down: Infinity }
    return {
      up: view.scrollTop,
      down: view.scrollHeight - view.clientHeight - view.scrollTop,
    }
  }

  const show = (next: HTMLElement, at: StripPlace, scale: number) => {
    const box = seen()
    const line = next.getBoundingClientRect()
    const page = next.closest(SLOT_HOOK.is('sheet-page'))?.getBoundingClientRect() ?? box
    const left = Math.max(page.left, box.left)
    Object.assign(layer.style, {
      left: `${left}px`,
      top: `${box.top}px`,
      width: `${Math.min(page.right, box.right) - left}px`,
      height: `${box.bottom - box.top}px`,
    })
    strip.dataset['at'] = at
    const drawn = drawnSpan(next)
    strip.style.height = `${(drawn.bottom - drawn.top) * scale + 2 * STRIP_PAD}px`
    const picture = pictureOf(next)
    Object.assign(picture.style, {
      position: 'absolute',
      left: `${Math.max(0, line.left - left)}px`,
      top: `${STRIP_PAD - (drawn.top - line.top) * scale}px`,
      width: `${next.offsetWidth}px`,
      margin: '0',
      transform: `scale(${(line.width / next.offsetWidth) * scale})`,
      transformOrigin: '0 0',
    })
    stage.replaceChildren(picture)
    layer.hidden = false
    strip.animate([{ translate: ENTERS_FROM[at] }, { translate: '0 0' }], timing(strip))
  }

  const prepare = (line: HTMLElement, next: HTMLElement) => {
    window.clearTimeout(timer)
    ahead = next
    if (!nextLine) return
    const look = () => {
      if (!line.isConnected || !next.isConnected) return
      const { by, strip: beside } = aheadOf({
        here: drawnSpan(line),
        next: drawnSpan(next),
        view: seen(),
        room: roomToMove(),
      })
      if (by !== 0) glide(line, by)
      if (!beside) return
      const { at, scale } = beside
      if (by === 0) show(next, at, scale)
      else timer = window.setTimeout(() => next.isConnected && show(next, at, scale), SCROLL_MS)
    }
    const wait = movedAt + SCROLL_MS - performance.now()
    if (wait > 0) timer = window.setTimeout(look, wait)
    else look()
  }

  return {
    clear: () => {
      hide()
      opened = null
      ahead = null
    },
    open: (line) => {
      const next = line === opened ? ahead : null
      opened = line
      ahead = next
      if (follow === 'still') {
        if (!next) hide()
        return true
      }
      const box = seen()
      const at = drawnSpan(line)
      const height = box.bottom - box.top
      const down = at.top - box.top
      const stays =
        down >= 0 && at.bottom <= box.bottom && (follow === 'turn' || down <= height * KEPT_UNTIL)
      if (stays && next) return true
      hide()
      if (!stays) glide(line, down - Math.min(TURN_ROOM, height - (at.bottom - at.top)))
      if (next) prepare(line, next)
      return true
    },
    prepare,
  }
}
