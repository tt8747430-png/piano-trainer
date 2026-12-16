import { ownSongId, type OwnSongId, type PiecesStore, type SharedSong } from '@/entities/piece'

export function addSong(
  store: PiecesStore,
  song: SharedSong,
  author?: string,
  publicId?: string,
): OwnSongId {
  const { songs, nextSong } = store.getState()
  const id = ownSongId(nextSong)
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
