import {
  readSharedSong,
  savedMusic,
  SHARED_LAYOUTS,
  type PieceMusic,
  type SharedSong,
} from '@/entities/piece'
import { isRecord } from '@/shared/lib'

export function publicSongBody(music: PieceMusic, title: string): object {
  const saved = savedMusic(music)
  return { ...saved, title, ...(saved.flows.length > 1 ? { format: SHARED_LAYOUTS } : {}) }
}

export function readPublicSong(body: unknown): SharedSong | null {
  if (!isRecord(body)) return null
  const { format, ...song } = body
  return readSharedSong(song, { placesShared: format !== SHARED_LAYOUTS })
}
