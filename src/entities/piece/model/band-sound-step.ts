import { isRecord } from '@/shared/lib'

const onThePiano = (band: unknown): unknown =>
  isRecord(band) && band.sound === undefined ? { ...band, sound: 'piano' } : band

const withBand = (holder: unknown): unknown =>
  isRecord(holder) && holder.band !== undefined
    ? { ...holder, band: onThePiano(holder.band) }
    : holder

export function bandsPlayThePiano(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { songs, chordTracks } = saved
  return {
    ...saved,
    ...(Array.isArray(songs) ? { songs: songs.map(withBand) } : {}),
    ...(isRecord(chordTracks)
      ? { chordTracks: { ...chordTracks, inHand: withBand(chordTracks.inHand) } }
      : {}),
  }
}
