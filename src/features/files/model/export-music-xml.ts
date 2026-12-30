import { type PieceMusic } from '@/entities/piece'
import { downloadFile, FILE_FORMATS, type FileFormat, fileNamed, fileTitle } from '@/shared/lib'
import { writeZip } from '@/shared/lib/zip'
import { musicXmlToMscx, writeMscz, writeMxl } from '@/shared/lib/musicxml'
import { movementFileTitle } from './movement-titles'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { movementMusic } from './song-movements'

export type MusicXmlFormat = 'musicxml' | 'mxl' | 'mscz'

const SCORE_FILES = {
  musicxml: FILE_FORMATS.musicXml,
  mxl: FILE_FORMATS.mxl,
  mscz: FILE_FORMATS.mscz,
} as const satisfies Record<MusicXmlFormat, FileFormat>

async function scoreBytes(xml: string, format: MusicXmlFormat): Promise<Uint8Array<ArrayBuffer>> {
  if (format === 'mxl') return writeMxl(xml)
  if (format === 'mscz') return writeMscz(musicXmlToMscx(xml))
  return new TextEncoder().encode(xml)
}

export interface ScoreFileNames extends Pick<
  SongFileNames,
  'title' | 'staffNames' | 'piano' | 'words'
> {
  readonly credits: Pick<SongFileNames, 'composer' | 'lyricist'>
  readonly headingsOf: (music: PieceMusic) => readonly string[]
}

function movementNames(
  { credits, headingsOf, ...song }: ScoreFileNames,
  music: PieceMusic,
  title: string | undefined,
): SongFileNames {
  const { composer, lyricist, arranger, translator, copyright, source, opus, subtitle } =
    music.header ?? {}
  return {
    ...song,
    ...credits,
    ...(title ? { movement: title } : {}),
    ...(subtitle ? { subtitle } : {}),
    ...(composer ? { composer } : {}),
    ...(lyricist ? { lyricist } : {}),
    ...(arranger ? { arranger } : {}),
    ...(translator ? { translator } : {}),
    ...(copyright ? { rights: copyright } : {}),
    ...(source ? { source } : {}),
    ...(opus ? { opus } : {}),
    headings: headingsOf(music),
  }
}

export function scoreFiles(
  music: PieceMusic,
  names: ScoreFileNames,
  format: MusicXmlFormat = 'musicxml',
) {
  const movements = movementMusic(music)
  return Promise.all(
    movements.map(async (movement, at) => ({
      title:
        movements.length === 1 ? names.title : movementFileTitle(names.title, at, movement.title),
      data: await scoreBytes(
        musicXmlOf(movement.music, movementNames(names, movement.music, movement.title)),
        format,
      ),
    })),
  )
}

export async function exportMusicXml(
  music: PieceMusic,
  names: ScoreFileNames,
  format?: MusicXmlFormat,
): Promise<void> {
  const files = await scoreFiles(music, names, format)
  const kind = SCORE_FILES[format ?? 'musicxml']
  const [only] = files
  if (only && files.length === 1) {
    downloadFile(only.data, fileTitle(only.title), kind)
    return
  }
  downloadFile(
    await writeZip(
      files.map(({ title, data }) => ({ name: fileNamed(fileTitle(title), kind), data })),
    ),
    fileTitle(names.title),
    FILE_FORMATS.zip,
  )
}
