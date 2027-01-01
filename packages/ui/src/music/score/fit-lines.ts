import { elementsIn } from '../../lib/elements'

const LINES = [
  'g.system > path',
  'g.staff > path',
  'g.ledgerLines path',
  'g.barLine path',
  'g.stem path',
].join(', ')
const OFF_MIDDLE_PX = 0.03
const STRAIGHT = /^M(\S+) (\S+) L(\S+) (\S+)$/

export const fittedLine = (width: number, pixels: number) => ({
  width: Math.max(1, Math.round(width * pixels)) / pixels,
  shift: OFF_MIDDLE_PX / pixels,
})

function boxOf(path: SVGPathElement, width: number, shift: number): string | null {
  const [x1, y1, x2, y2] =
    STRAIGHT.exec(path.getAttribute('d')?.trim() ?? '')
      ?.slice(1)
      .map(Number) ?? []
  if (x1 === undefined || y1 === undefined || x2 === undefined || y2 === undefined) return null
  if (path.hasAttribute('stroke-dasharray') || (x1 !== x2 && y1 !== y2)) return null
  const [across, down] = x1 === x2 ? [width / 2, 0] : [0, width / 2]
  const [left, right] = [Math.min(x1, x2) - across + shift, Math.max(x1, x2) + across + shift]
  const [top, bottom] = [Math.min(y1, y2) - down + shift, Math.max(y1, y2) + down + shift]
  return `path("M${left} ${top}H${right}V${bottom}H${left}Z")`
}

function screenPixelsIn(drawing: SVGSVGElement): number {
  const shown = drawing.ownerSVGElement?.getBoundingClientRect().width ?? 0
  return (shown / drawing.viewBox.baseVal.width) * window.devicePixelRatio
}

function fitLines(drawing: SVGSVGElement, pixels: number) {
  for (const path of elementsIn(drawing, LINES, SVGPathElement)) {
    const width = Number(path.getAttribute('stroke-width'))
    if (!(width > 0)) continue
    const fitted = fittedLine(width, pixels)
    const box = boxOf(path, fitted.width, fitted.shift)
    if (box === null) continue
    path.classList.add('crisp-line')
    path.style.setProperty('--line-box', box)
  }
}

const fittedTo = new WeakMap<SVGSVGElement, number>()

export function fitLinesToPixels(hosts: readonly Element[]) {
  const drawings = hosts
    .flatMap((host) => elementsIn(host, 'svg.definition-scale', SVGSVGElement))
    .map((drawing) => ({ drawing, pixels: screenPixelsIn(drawing) }))
  for (const { drawing, pixels } of drawings) {
    if (!Number.isFinite(pixels) || pixels <= 0 || fittedTo.get(drawing) === pixels) continue
    fittedTo.set(drawing, pixels)
    fitLines(drawing, pixels)
  }
}
