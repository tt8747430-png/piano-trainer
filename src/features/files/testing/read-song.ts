import type { ReadSong, SongFileResult } from '../model/song-of-music-xml'

export function readSong(result: SongFileResult): ReadSong {
  if (!result.ok) throw new Error(`The song does not read: ${result.problem}`)
  return result
}
