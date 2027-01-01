const PIECE = 'id-'

export const lineIdOf = (piece: Element): string =>
  piece.id ||
  ([...piece.classList].find((name) => name.startsWith(PIECE))?.slice(PIECE.length) ?? '')

export function piecesById(svg: Element): ReadonlyMap<string, readonly Element[]> {
  const pieces = new Map<string, Element[]>()
  for (const piece of svg.querySelectorAll(`[id], [class*="${PIECE}"]`)) {
    const id = lineIdOf(piece)
    pieces.set(id, [...(pieces.get(id) ?? []), piece])
  }
  return pieces
}
