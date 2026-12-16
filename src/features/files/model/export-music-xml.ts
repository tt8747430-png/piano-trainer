import type { PieceMusic } from '@/entities/piece'
import { downloadFile, FILE_FORMATS, type FileFormat, fileTitle } from '@/shared/lib'
import { musicXmlToMscx, writeMscz, writeMxl } from '@/shared/lib/musicxml'
import { musicXmlOf, type SongFileNames } from './music-xml-of'

export type MusicXmlFormat = 'musicxml' | 'mxl' | 'mscz'

const SCORE_FILES = {
  musicxml: FILE_FORMATS.musicXml,
  mxl: FILE_FORMATS.mxl,
  mscz: FILE_FORMATS.mscz,
} as const satisfies Record<MusicXmlFormat, FileFormat>

function scoreBytes(xml: string, format: MusicXmlFormat): Uint8Array<ArrayBuffer> {
  if (format === 'mxl') return writeMxl(xml)
  if (format === 'mscz') return writeMscz(musicXmlToMscx(xml))
  return new TextEncoder().encode(xml)
}

export function exportMusicXml(
  music: PieceMusic,
  names: SongFileNames,
  format: MusicXmlFormat = 'musicxml',
): void {
  downloadFile(
    scoreBytes(musicXmlOf(music, names), format),
    fileTitle(names.title),
    SCORE_FILES[format],
  )
}
