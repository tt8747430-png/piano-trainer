import type { PieceMusic } from '@/entities/piece'
import { downloadFile, fileTitle } from '@/shared/lib'
import { musicXmlToMscx, writeMscz, writeMxl } from '@/shared/lib/musicxml'
import { musicXmlOf, type SongFileNames } from './music-xml-of'

const MUSIC_XML_TYPE = 'application/vnd.recordare.musicxml+xml'
const MXL_TYPE = 'application/vnd.recordare.musicxml'
const MSCZ_TYPE = 'application/x-musescore'

export type ScoreFormat = 'musicxml' | 'mxl' | 'mscz'

const scoreFileName = (title: string, format: ScoreFormat): string =>
  `${fileTitle(title)}.${format}`

function scoreFile(
  xml: string,
  format: ScoreFormat,
): { bytes: Uint8Array<ArrayBuffer>; type: string } {
  if (format === 'mxl') return { bytes: writeMxl(xml), type: MXL_TYPE }
  if (format === 'mscz') return { bytes: writeMscz(musicXmlToMscx(xml)), type: MSCZ_TYPE }
  return { bytes: new TextEncoder().encode(xml), type: MUSIC_XML_TYPE }
}

export function exportScore(
  music: PieceMusic,
  names: SongFileNames,
  format: ScoreFormat = 'musicxml',
): void {
  const { bytes, type } = scoreFile(musicXmlOf(music, names), format)
  downloadFile(bytes, scoreFileName(names.title, format), type)
}
