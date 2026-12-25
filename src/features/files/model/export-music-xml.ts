import { flowCasts, focusFlow, hasFlows, type PieceMusic } from '@/entities/piece'
import { downloadFile, FILE_FORMATS, type FileFormat, fileNamed, fileTitle } from '@/shared/lib'
import { writeZip } from '@/shared/lib/zip'
import { musicXmlToMscx, writeMscz, writeMxl } from '@/shared/lib/musicxml'
import { movementFileTitle } from './movement-titles'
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
  if (hasFlows(music)) {
    const files = flowCasts(music).map((cast, at) => ({
      name: fileNamed(
        fileTitle(movementFileTitle(names.title, at, cast.title)),
        SCORE_FILES[format],
      ),
      data: scoreBytes(
        musicXmlOf(focusFlow(music, cast.id), {
          ...names,
          ...(cast.title ? { movement: cast.title } : {}),
        }),
        format,
      ),
    }))
    downloadFile(writeZip(files), fileTitle(names.title), FILE_FORMATS.zip)
    return
  }
  downloadFile(
    scoreBytes(musicXmlOf(music, names), format),
    fileTitle(names.title),
    SCORE_FILES[format],
  )
}
