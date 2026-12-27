const REACH = { before: 0.75, after: 2 } as const

export function atCaret(x: number, caret: number | null, space: number): boolean {
  if (caret === null) return false
  const off = (x - caret) / space
  return off > -REACH.before && off < REACH.after
}
