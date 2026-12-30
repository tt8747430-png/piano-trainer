const GAP = 8
const EDGE = 8
const LONG = 320

interface Size {
  readonly width: number
  readonly height: number
}

const within = (at: number, size: number, room: number) =>
  Math.max(EDGE, Math.min(at, room - size - EDGE))

const anchor = (start: number, size: number, pointer: number | undefined) =>
  size > LONG ? { start: pointer ?? start + size / 2, size: 0 } : { start, size }

export function tipPlace({
  control,
  tip,
  view,
  pointer,
}: {
  readonly control: Size & { readonly left: number; readonly top: number }
  readonly tip: Size
  readonly view: Size
  readonly pointer: { readonly x: number; readonly y: number } | null
}): { readonly left: number; readonly top: number } {
  const across = anchor(control.left, control.width, pointer?.x)
  const down = anchor(control.top, control.height, pointer?.y)
  const above = down.start - GAP - tip.height
  return {
    left: within(across.start + across.size / 2 - tip.width / 2, tip.width, view.width),
    top: within(above >= EDGE ? above : down.start + down.size + GAP, tip.height, view.height),
  }
}
