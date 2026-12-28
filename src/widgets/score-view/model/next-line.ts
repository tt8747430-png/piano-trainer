import { elementsIn, SLOT_HOOK } from '@piano/ui/lib'
import type { BarRange } from '@/features/playback'
import { FIRST_BAR_HOOK } from './dom-hooks'

export function nextLineBar(
  groups: readonly { readonly bar: number }[],
  current: number,
  loop: BarRange | null,
  line: BarRange,
): number | null {
  const looping = loop !== null && line.last >= loop.first && line.first <= loop.last
  for (const { bar } of groups.slice(current)) {
    if (looping && bar > loop.last) break
    if (bar < line.first || bar > line.last) return bar
  }
  return looping && loop.first < line.first ? loop.first : null
}

export function lineOfBar(bar: number): HTMLElement | null {
  const starts = [...elementsIn(document, FIRST_BAR_HOOK.any, HTMLElement)].filter(
    (mark) => Number(FIRST_BAR_HOOK.read(mark)) <= bar,
  )
  const line = starts.at(-1)?.closest(SLOT_HOOK.is('sheet-system'))
  return line instanceof HTMLElement ? line : null
}
