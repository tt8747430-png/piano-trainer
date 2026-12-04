import type { FolderPaint } from '@/entities/library'

const PAINT: Readonly<Record<FolderPaint, string>> = {
  sand: 'bg-paint-sand',
  sky: 'bg-paint-sky',
  grass: 'bg-paint-grass',
  yellow: 'bg-paint-yellow',
  lilac: 'bg-paint-lilac',
}

export const playlistPaint = (paint: FolderPaint | 'rose') =>
  paint === 'rose' ? 'bg-destructive/15' : PAINT[paint]
