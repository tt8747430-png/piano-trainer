import { type SongVersion } from '@/entities/piece'
import { pathTo } from '@/shared/lib'
import type { NoteParam } from '@/shared/lib/music'

export interface PlayedAs {
  readonly transpose: number
  readonly tonic?: NoteParam | undefined
  readonly version: SongVersion
}

export function pieceLink(piece: string, { transpose, tonic, version }: PlayedAs): string {
  const search = new URLSearchParams({
    transpose: String(transpose),
    ...(tonic ? { tonic } : {}),
    version,
  })
  return `${pathTo('/play/$pieceId', { pieceId: piece })}?${search}`
}
