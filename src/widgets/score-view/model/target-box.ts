export interface TargetBox {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

export const boxAround = (
  edges: {
    readonly left: number
    readonly top: number
    readonly right: number
    readonly bottom: number
  },
  reach = 0,
): TargetBox => ({
  left: edges.left - reach,
  top: edges.top - reach,
  width: edges.right - edges.left + 2 * reach,
  height: edges.bottom - edges.top + 2 * reach,
})

export const reaching = (box: TargetBox, least: number): TargetBox => {
  const width = Math.max(box.width, least)
  const height = Math.max(box.height, least)
  return {
    left: box.left - (width - box.width) / 2,
    top: box.top - (height - box.height) / 2,
    width,
    height,
  }
}
