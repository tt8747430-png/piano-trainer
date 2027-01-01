import { use, useEffect, useLayoutEffect, type RefObject } from 'react'
import { elementsIn } from '../../lib/elements'
import { CanvasScale } from '../canvas-zoom'

const LINES = ['g.staff > path', 'g.ledgerLines path', 'g.barLine path', 'g.stem path'].join(', ')
const STRAIGHT = /^M(\S+) (\S+) L(\S+) (\S+)$/
const ZOOM_REST_MS = 160

function boxOf(path: SVGPathElement, width: number): string | null {
  const [x1, y1, x2, y2] =
    STRAIGHT.exec(path.getAttribute('d')?.trim() ?? '')
      ?.slice(1)
      .map(Number) ?? []
  if (x1 === undefined || y1 === undefined || x2 === undefined || y2 === undefined) return null
  if (path.hasAttribute('stroke-dasharray') || (x1 !== x2 && y1 !== y2)) return null
  const [across, down] = x1 === x2 ? [width / 2, 0] : [0, width / 2]
  const [left, right] = [Math.min(x1, x2) - across, Math.max(x1, x2) + across]
  const [top, bottom] = [Math.min(y1, y2) - down, Math.max(y1, y2) + down]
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
    const box = boxOf(path, Math.max(1, Math.round(width * pixels)) / pixels)
    if (box === null) continue
    path.classList.add('crisp-line')
    path.style.setProperty('--line-box', box)
  }
}

const fitted = new WeakMap<SVGSVGElement, number>()
const waiting = new Set<HTMLElement>()

function fitWaiting() {
  const drawings = [...waiting]
    .flatMap((host) => elementsIn(host, 'svg.definition-scale', SVGSVGElement))
    .map((drawing) => ({ drawing, pixels: screenPixelsIn(drawing) }))
  waiting.clear()
  for (const { drawing, pixels } of drawings) {
    if (!Number.isFinite(pixels) || pixels <= 0 || fitted.get(drawing) === pixels) continue
    fitted.set(drawing, pixels)
    fitLines(drawing, pixels)
  }
}

function fitBeforePaint(host: HTMLElement | null) {
  if (!host) return
  if (waiting.size === 0) queueMicrotask(fitWaiting)
  waiting.add(host)
}

export function CrispLines({
  host,
  drawn,
}: {
  readonly host: RefObject<HTMLElement | null>
  readonly drawn: unknown
}) {
  const zoom = use(CanvasScale)
  useLayoutEffect(() => {
    fitBeforePaint(host.current)
  }, [host, drawn])
  useEffect(() => {
    let rest = 0
    const fitAtRest = () => {
      window.clearTimeout(rest)
      rest = window.setTimeout(() => fitBeforePaint(host.current), ZOOM_REST_MS)
    }
    fitAtRest()
    window.addEventListener('resize', fitAtRest)
    return () => {
      window.clearTimeout(rest)
      window.removeEventListener('resize', fitAtRest)
    }
  }, [host, drawn, zoom])
  return null
}
