import type { PieceMusic } from '@/entities/piece'
import { downloadFile, fileTitle } from '@/shared/lib'
import { writeMxl } from '@/shared/lib/musicxml'
import { musicXmlOf, type SongFileNames } from './music-xml-of'

const MUSIC_XML_TYPE = 'application/vnd.recordare.musicxml+xml'
const MXL_TYPE = 'application/vnd.recordare.musicxml'

const musicXmlFileName = (title: string, format: MusicXmlFormat = 'musicxml'): string =>
  `${fileTitle(title)}.${format}`

export type MusicXmlFormat = 'musicxml' | 'mxl'

export function exportMusicXml(
  music: PieceMusic,
  names: SongFileNames,
  format: MusicXmlFormat = 'musicxml',
): void {
  const xml = musicXmlOf(music, names)
  downloadFile(
    format === 'mxl' ? writeMxl(xml) : new TextEncoder().encode(xml),
    musicXmlFileName(names.title, format),
    format === 'mxl' ? MXL_TYPE : MUSIC_XML_TYPE,
  )
}
