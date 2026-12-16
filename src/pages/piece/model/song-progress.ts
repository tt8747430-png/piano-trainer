import { sectionCount, type Piece } from '@/entities/piece'

export function sectionIndex(piece: Piece, param: string): number | null {
  const number = /^[1-9]\d{0,3}$/.test(param) ? Number(param) : 0
  return number >= 1 && number <= sectionCount(piece) ? number - 1 : null
}
