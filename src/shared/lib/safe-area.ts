import { createContext, use, useMemo, useSyncExternalStore } from 'react'

interface Edges {
  readonly top: number
  readonly right: number
  readonly bottom: number
  readonly left: number
}

const GAP = 5

let known: string | undefined
let watching = false

function readInsets(): string {
  const probe = document.createElement('div')
  probe.style.cssText =
    'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'
  document.body.append(probe)
  const style = getComputedStyle(probe)
  const sides = [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft]
  probe.remove()
  return sides.map((side) => parseFloat(side) || 0).join(' ')
}

function insets(): string {
  if (!watching) {
    watching = true
    window.addEventListener('resize', () => {
      known = undefined
    })
  }
  known ??= readInsets()
  return known
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

export function useLayerPadding(): Edges {
  const read = useSyncExternalStore(subscribe, insets)
  const floor = use(LayerFloor)
  return useMemo(() => {
    const [top = 0, right = 0, bottom = 0, left = 0] = read.split(' ').map(Number)
    return { top: top + GAP, right: right + GAP, bottom: bottom + floor + GAP, left: left + GAP }
  }, [read, floor])
}

export const LayerFloor = createContext(0)
