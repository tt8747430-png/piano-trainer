import { isTextField } from './keyboard-reveal'

const ALIGNS: Partial<Record<string, ScrollLogicalPosition>> = {
  start: 'start',
  center: 'center',
  end: 'end',
}

const PAGE_TITLE = 'h1[tabindex="-1"]'

function snapOf(target: Element): { area: Element; inline: ScrollLogicalPosition } {
  for (let node: Element | null = target; node; node = node.parentElement) {
    const inline = ALIGNS[getComputedStyle(node).scrollSnapAlign.split(' ').at(-1) ?? 'none']
    if (inline) return { area: node, inline }
  }
  return { area: target, inline: 'nearest' }
}

export function startFocusReveal(): () => void {
  const onFocusIn = (event: FocusEvent) => {
    const target = event.target
    if (!(target instanceof Element) || isTextField(target)) return
    if (target.matches(PAGE_TITLE) || !target.matches(':focus-visible')) return
    const { area, inline } = snapOf(target)
    area.scrollIntoView({ block: 'nearest', inline })
  }
  document.addEventListener('focusin', onFocusIn)
  return () => document.removeEventListener('focusin', onFocusIn)
}
