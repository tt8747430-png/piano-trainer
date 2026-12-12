import { isTextField } from './keyboard-reveal'

export const RING_REACH = 5

const ALIGNS: Partial<Record<string, ScrollLogicalPosition>> = {
  start: 'start',
  center: 'center',
  end: 'end',
}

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
    if (!(target instanceof Element) || isTextField(target) || !target.matches(':focus-visible'))
      return
    const { area, inline } = snapOf(target)
    area.scrollIntoView({ block: 'nearest', inline })
  }
  document.addEventListener('focusin', onFocusIn)
  return () => document.removeEventListener('focusin', onFocusIn)
}
