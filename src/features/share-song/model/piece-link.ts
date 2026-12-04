import type { SongVersion } from '@/features/practice'

export interface PlayedAs {
  readonly transpose: number
  readonly version: SongVersion
}

export function pieceLink(piece: string, { transpose, version }: PlayedAs): string {
  const search = new URLSearchParams({ transpose: String(transpose), version })
  return `/play/${encodeURIComponent(piece)}?${search}`
}
