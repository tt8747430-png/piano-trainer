import { closestOf, elementIn, elementsIn, LAPTOP, motionReduced } from '@piano/ui/lib'
import { CHART_HOOK } from './dom-hooks'

const SHEET_ROOM = 448

export function revealChord(tile: HTMLElement) {
  if (matchMedia(LAPTOP).matches) {
    if (innerHeight - tile.getBoundingClientRect().bottom < SHEET_ROOM)
      tile.scrollIntoView({ block: 'start', behavior: 'instant' })
    return
  }
  const chart = closestOf(tile, CHART_HOOK.any, HTMLElement)
  const behavior = motionReduced() ? 'instant' : 'smooth'
  const bring = (tries: number) => {
    const sheet = elementIn(document, '[role=dialog][data-swipe-direction=down]', HTMLElement)
    if (!sheet || !chart) {
      if (tries > 0) requestAnimationFrame(() => bring(tries - 1))
      else tile.scrollIntoView({ block: 'nearest', behavior })
      return
    }
    const sheetTop = innerHeight - parseFloat(getComputedStyle(sheet).bottom) - sheet.offsetHeight
    const at = tile.getBoundingClientRect()
    const under = at.bottom - (sheetTop - 16)
    const above = at.top - (chart.getBoundingClientRect().top + 16)
    const by = under > 0 ? Math.min(under, above) : Math.min(0, above)
    if (by !== 0) chart.scrollBy({ top: by, behavior })
  }
  requestAnimationFrame(() => bring(10))
}

export function gridCells(chart: ParentNode) {
  return elementsIn(chart, 'ol [aria-roledescription], ol [data-add]', HTMLElement)
}

export const ARROWS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'])

export function tileToward(from: HTMLElement, key: string): HTMLElement | null {
  const tiles = gridCells(from.closest(CHART_HOOK.any) ?? document)
  const at = tiles.indexOf(from)
  if (key === 'ArrowLeft') return tiles[at - 1] ?? null
  if (key === 'ArrowRight') return tiles[at + 1] ?? null
  const here = from.getBoundingClientRect()
  const down = key === 'ArrowDown'
  const rows = tiles
    .map((tile) => ({ tile, box: tile.getBoundingClientRect() }))
    .filter(({ box }) => (down ? box.top > here.bottom - 1 : box.bottom < here.top + 1))
  if (rows.length === 0) return null
  const row = down
    ? Math.min(...rows.map(({ box }) => box.top))
    : Math.max(...rows.map(({ box }) => box.top))
  const middle = here.left + here.width / 2
  return (
    rows
      .filter(({ box }) => box.top === row)
      .sort(
        (a, b) =>
          Math.abs(a.box.left + a.box.width / 2 - middle) -
          Math.abs(b.box.left + b.box.width / 2 - middle),
      )[0]?.tile ?? null
  )
}
