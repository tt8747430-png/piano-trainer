const NEAR = 8

export function sectionStep(tops: readonly number[], way: 1 | -1): number | null {
  const at =
    way === 1 ? tops.findIndex((top) => top > NEAR) : tops.findLastIndex((top) => top < -NEAR)
  return at === -1 ? null : at
}
