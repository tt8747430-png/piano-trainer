import { elementsIn } from './lib/elements'

const SIZED_BY = 'data-sized-by'

export const sizedBy = (
  ...panels: readonly string[]
): Readonly<Record<typeof SIZED_BY, string>> => ({
  [SIZED_BY]: panels.join(' '),
})

const sizedElements = (panel: string) =>
  elementsIn(document, `[${SIZED_BY}~="${panel}"]`, HTMLElement)

export function dragPanelSize(panel: string, size: number) {
  for (const element of sizedElements(panel))
    element.style.setProperty(`--live-${panel}`, `${size}px`)
}

export function keepPanelSize(panel: string, size: number) {
  document.documentElement.style.setProperty(`--panel-${panel}`, `${size}px`)
  for (const element of sizedElements(panel)) element.style.removeProperty(`--live-${panel}`)
}
