import type { PieceMusic } from '@/entities/piece'
import { downloadFile, fileTitle } from '@/shared/lib'
import { musicXmlToMscx, writeMscz, writeMxl } from '@/shared/lib/musicxml'
import { musicXmlOf, type SongFileNames } from './music-xml-of'

/** MusicXML's own media type (its text form). */
const MUSIC_XML_TYPE = 'application/vnd.recordare.musicxml+xml'
/** Compressed MusicXML's. */
const MXL_TYPE = 'application/vnd.recordare.musicxml'
/** MuseScore's. */
const MSCZ_TYPE = 'application/x-musescore'

/** A score file's name: its title, with nothing a file system refuses, as its format. */
const scoreFileName = (title: string, format: ScoreFormat): string =>
  `${fileTitle(title)}.${format}`

/**
 * A score's file: MusicXML as text (.musicxml), compressed (.mxl, R29 A29) as most notation apps save
 * it, or MuseScore's own (.mscz), which MuseScore opens as its own file.
 */
export type ScoreFormat = 'musicxml' | 'mxl' | 'mscz'

/** A format's bytes and media type, of the score's MusicXML. */
function scoreFile(
  xml: string,
  format: ScoreFormat,
): { bytes: Uint8Array<ArrayBuffer>; type: string } {
  if (format === 'mxl') return { bytes: writeMxl(xml), type: MXL_TYPE }
  if (format === 'mscz') return { bytes: writeMscz(musicXmlToMscx(xml)), type: MSCZ_TYPE }
  return { bytes: new TextEncoder().encode(xml), type: MUSIC_XML_TYPE }
}

/**
 * Saves a song's music as a score file named for its title (ADR 0107), as the browser saves a
 * download: the music as written, as MusicXML 4.0 any notation app opens, or as MuseScore's own.
 */
export function exportScore(
  music: PieceMusic,
  names: SongFileNames,
  format: ScoreFormat = 'musicxml',
): void {
  const { bytes, type } = scoreFile(musicXmlOf(music, names), format)
  downloadFile(bytes, scoreFileName(names.title, format), type)
}
