export interface CanvasView {
  readonly x: number
  readonly y: number
  readonly zoom: number
}

export interface Size {
  readonly width: number
  readonly height: number
}

const ZOOM = { least: 0.1, most: 4 } as const
export const ZOOM_STOPS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const

const STOP_SLACK = 0.005

export function zoomStop(ratio: number, direction: 1 | -1): number {
  const stops = direction > 0 ? ZOOM_STOPS : [...ZOOM_STOPS].reverse()
  return stops.find((stop) => (stop - ratio) * direction > STOP_SLACK) ?? stops.at(-1) ?? 1
}

export const zoomEnds = (ratio: number) => ({
  least: ratio <= ZOOM_STOPS[0] + STOP_SLACK,
  most: ratio >= ZOOM_STOPS[5] - STOP_SLACK,
})
const FIT_MARGIN = 16
const FIT_MOST = 1.5

const clampZoom = (zoom: number): number => Math.min(ZOOM.most, Math.max(ZOOM.least, zoom))

export function zoomAt(
  view: CanvasView,
  zoom: number,
  point: { readonly x: number; readonly y: number },
): CanvasView {
  const next = clampZoom(zoom)
  const ratio = next / view.zoom
  return {
    x: point.x - (point.x - view.x) * ratio,
    y: point.y - (point.y - view.y) * ratio,
    zoom: next,
  }
}

export function fitWidth(
  content: Size,
  column: number | undefined,
  viewport: Size,
  { right = 0, line }: { right?: number; line?: number | undefined } = {},
): CanvasView {
  const room = viewport.width - right
  const zoom = clampZoom(
    Math.min(
      FIT_MOST,
      column === undefined ? Infinity : (room - 2 * FIT_MARGIN) / column,
      line && line > 0 ? (viewport.height - 2 * FIT_MARGIN) / line : Infinity,
    ),
  )
  const wide = content.width * zoom
  return {
    x: column === undefined && wide > room ? FIT_MARGIN : (room - wide) / 2,
    y: FIT_MARGIN,
    zoom,
  }
}

export function fitPage(
  page: {
    readonly left: number
    readonly top: number
    readonly width: number
    readonly height: number
  },
  viewport: Size,
  right = 0,
): CanvasView {
  const room = viewport.width - right
  const zoom = clampZoom(
    Math.min(
      (room - 2 * FIT_MARGIN) / page.width,
      (viewport.height - 2 * FIT_MARGIN) / page.height,
    ),
  )
  return {
    x: (room - page.width * zoom) / 2 - page.left * zoom,
    y: FIT_MARGIN - page.top * zoom,
    zoom,
  }
}

export interface PagesArea {
  readonly left: number
  readonly width: number
  readonly height: number
}

export function panBy(
  view: CanvasView,
  dx: number,
  dy: number,
  pages: PagesArea,
  viewport: Size,
): CanvasView {
  const keep = (at: number, by: number, length: number, room: number) => {
    const ends = [FIT_MARGIN, room - FIT_MARGIN - length, at]
    return Math.min(Math.max(...ends), Math.max(Math.min(...ends), at + by))
  }
  const inset = pages.left * view.zoom
  return {
    ...view,
    x: keep(view.x + inset, dx, pages.width * view.zoom, viewport.width) - inset,
    y: keep(view.y, dy, pages.height * view.zoom, viewport.height),
  }
}

const GLIDE_MS = 325
export const GLIDE_REST_MS = GLIDE_MS * 6

export const glideAfter = (speed: number, ms: number): number =>
  speed * GLIDE_MS * (1 - Math.exp(-ms / GLIDE_MS))

export function reveal(
  view: CanvasView,
  box: {
    readonly top: number
    readonly bottom: number
    readonly left: number
    readonly right: number
  },
  viewport: Size,
): CanvasView {
  const along = (start: number, end: number, at: number, room: number) => {
    const from = at + start * view.zoom
    const to = at + end * view.zoom
    if (from < FIT_MARGIN) return at + FIT_MARGIN - from
    if (to > room - FIT_MARGIN) return at - Math.min(to - (room - FIT_MARGIN), from - FIT_MARGIN)
    return at
  }
  return {
    ...view,
    x: along(box.left, box.right, view.x, viewport.width),
    y: along(box.top, box.bottom, view.y, viewport.height),
  }
}
