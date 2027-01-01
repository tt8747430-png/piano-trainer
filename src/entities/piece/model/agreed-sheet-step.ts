import { isRecord, isText, recordOf } from '@/shared/lib'

function sheetOfSong(saved: Record<string, unknown>, id: string) {
  const songs: readonly unknown[] = Array.isArray(saved.songs) ? saved.songs : []
  const song = recordOf(songs.find((each) => isRecord(each) && each.id === id))
  const [flow] = Array.isArray(song.flows) ? song.flows : []
  return { style: recordOf(song.band).style, tempo: recordOf(recordOf(flow).music).tempo }
}

export function agreedSheetsNameTheirTempo(saved: unknown): unknown {
  if (!isRecord(saved) || !isRecord(saved.chordTracks) || !isRecord(saved.chordTracks.links))
    return saved
  const links = Object.fromEntries(
    Object.entries(saved.chordTracks.links).map(([id, link]) => [
      id,
      isRecord(link) && isText(link.agreed)
        ? { ...link, agreed: { body: link.agreed, ...sheetOfSong(saved, id) } }
        : link,
    ]),
  )
  return { ...saved, chordTracks: { ...saved.chordTracks, links } }
}
