import { SLOT_HOOK } from '../lib/dom-hooks'
import type { PageFollow } from '../lib/sheet-views'
import { REDUCED_MOTION } from '../lib/use-media-query'
import { aheadOf, TURN_ROOM, type PageTurner, type PreviewEdge } from './page-turn'

const HOLD_MS = 400
const SCROLL_MS = 450
const KEPT_UNTIL = 1 / 3

function pictureOf(line: HTMLElement): HTMLElement {
  const picture = document.createElement('div')
  picture.className = line.className
  picture.style.cssText = line.style.cssText
  for (const child of line.childNodes) picture.append(child.cloneNode(true))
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
  readonly rest: HTMLElement
}

export function createPageTurner(
  view: HTMLElement,
  { layer, slip, paper, stage, rest }: TurnParts,
  move?: (line: HTMLElement, by: number) => void,
  follow: PageFollow = 'turn',
): PageTurner {
  let shown: { readonly line: HTMLElement; readonly by: number } | null = null
  let timer = 0
  let scrolledAt = -Infinity
  let gliding = 0

  const clear = () => {
    window.clearTimeout(timer)
    cancelAnimationFrame(gliding)
    shown = null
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

  const preview = (next: HTMLElement, by: number, edge: PreviewEdge) => {
    const box = view.getBoundingClientRect()
    const line = next.getBoundingClientRect()
    const page = next.closest(SLOT_HOOK.is('sheet-page'))?.getBoundingClientRect() ?? box
    const left = Math.max(page.left, box.left)
    const right = Math.min(page.right, box.right)
    const height = line.height + 2 * TURN_ROOM
    const scale = line.width / next.offsetWidth
    Object.assign(layer.style, {
      left: `${left}px`,
      top: `${box.top}px`,
      width: `${right - left}px`,
      height: `${box.height}px`,
    })
    const top = edge === 'top' ? 0 : seen().bottom - box.top - height
    slip.dataset['edge'] = edge
    slip.style.top = `${top}px`
    slip.style.height = `${height}px`
    rest.style.top = `${height}px`
    const picture = pictureOf(next)
    Object.assign(picture.style, {
      position: 'absolute',
      left: `${line.left - left}px`,
      top: `${TURN_ROOM}px`,
      width: `${next.offsetWidth}px`,
      margin: '0',
      transform: `scale(${scale})`,
      transformOrigin: '0 0',
    })
    stage.replaceChildren(picture)
    slip.hidden = false
    rest.hidden = true
    layer.hidden = false
    shown = { line: next, by }
    const time = timing(slip)
    const [outside, inside] = edge === 'top' ? ['0 -100%', '0 100%'] : ['0 100%', '0 -100%']
    slip.animate([{ translate: outside }, { translate: '0 0' }], time)
    paper.animate([{ translate: inside }, { translate: '0 0' }], time)
  }

  const wipe = () => {
    slip.hidden = true
    stage.replaceChildren()
    const shade = rest
    shade.hidden = false
    shade.animate([{ translate: '0 0' }, { translate: '0 100%' }], {
      ...timing(shade),
      delay: window.matchMedia(REDUCED_MOTION).matches ? 0 : HOLD_MS,
    }).onfinish = () => {
      if (!shown) clear()
    }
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

  if (follow === 'scroll') return { clear, open: scrollTo, prepare: () => undefined }
  return {
    clear,
    open: (line) => {
      const ready = shown
      if (ready?.line === line) {
        shown = null
        go(line, ready.by, 'instant')
        wipe()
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
    prepare: (line, next) => {
      window.clearTimeout(timer)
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
        if (shown && ahead.kind !== 'preview') clear()
        if (ahead.kind === 'scroll') go(next, ahead.by, smooth())
        if (ahead.kind === 'preview') preview(next, ahead.by, ahead.at)
      }
      const wait = shown ? 0 : Math.max(0, scrolledAt + SCROLL_MS - performance.now())
      if (wait > 0) timer = window.setTimeout(look, wait)
      else look()
    },
  }
}
