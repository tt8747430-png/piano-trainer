import type { PieceId } from './types'

export interface ContentPosition {
  readonly section?: number
  readonly line?: number
  readonly bar?: number
  readonly chord?: number
  readonly staff?: number
  readonly note?: number
  readonly verse?: number
  readonly pedal?: number
}

const ORDER = ['section', 'line', 'bar', 'chord', 'staff', 'note', 'verse', 'pedal'] as const

const where = (position: ContentPosition): string =>
  ORDER.flatMap((part) => (position[part] === undefined ? [] : [`${part} ${position[part]}`])).join(
    ', ',
  )

export class ContentError extends Error {
  override readonly name = 'ContentError'
  readonly pieceId: PieceId
  readonly position: ContentPosition

  constructor(pieceId: PieceId, position: ContentPosition, problem: string) {
    const place = where(position)
    super(`${pieceId}${place ? ` · ${place}` : ''}: ${problem}`)
    this.pieceId = pieceId
    this.position = position
  }
}
