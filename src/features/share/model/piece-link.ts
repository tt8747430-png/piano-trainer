import { type SongVersion } from '@/entities/piece'
import { pathTo } from '@/shared/lib'

export interface PlayedAs {
  readonly transpose: number
  readonly version: SongVersion
}

export function pieceLink(piece: string, { transpose, version }: PlayedAs): string {
  const search = new URLSearchParams({ transpose: String(transpose), version })
  return `${pathTo('/play/$pieceId', { pieceId: piece })}?${search}`
}
