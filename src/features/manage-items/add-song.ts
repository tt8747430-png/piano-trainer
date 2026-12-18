import {
  personalSongId,
  type PersonalSongId,
  type PiecesStore,
  type SharedSong,
} from '@/entities/piece'

export function addSong(
  store: PiecesStore,
  song: SharedSong,
  author?: string,
  publicId?: string,
): PersonalSongId {
  const { songs, nextSong } = store.getState()
  const id = personalSongId(nextSong)
  store.setState({
    songs: [
      ...songs,
      {
        id,
        title: song.title,
        added: new Date().toISOString(),
        ...song.music,
        ...(author ? { author } : {}),
        ...(publicId ? { publicId } : {}),
      },
    ],
    nextSong: nextSong + 1,
  })
  return id
}
