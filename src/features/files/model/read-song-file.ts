import {
  isMscx,
  isZip,
  mscxToMusicXml,
  MxlError,
  NotAScoreError,
  unzipScore,
  XmlError,
  type NamedPart,
} from '@/shared/lib/musicxml'
import { isMidiFile, MidiFileError } from '@/shared/lib/read-midi-file'
import { songOfMidi, type MidiImportChoice } from './song-of-midi'
import { songOfMusicXml, SongFileError, type ReadSong } from './song-of-music-xml'
import { dotExtension, FILE_FORMATS } from '@/shared/lib'

const MOST_BYTES = 20 * 1024 * 1024

export const SONG_FILE_TYPES = [
  dotExtension(FILE_FORMATS.musicXml),
  dotExtension(FILE_FORMATS.mxl),
  '.xml',
  dotExtension(FILE_FORMATS.mscz),
  dotExtension(FILE_FORMATS.mscx),
  dotExtension(FILE_FORMATS.midi),
  '.midi',
  FILE_FORMATS.musicXml.type,
  FILE_FORMATS.mxl.type,
  FILE_FORMATS.mscz.type,
  'application/octet-stream',
  FILE_FORMATS.midi.type,
  'audio/x-midi',
].join(',')

export type SongFileProblem = SongFileError['reason']

type SongFileResult =
  ({ readonly ok: true } & ReadSong) | { readonly ok: false; readonly problem: SongFileProblem }

type ReadFileResult =
  | SongFileResult
  | { readonly ok: 'midi'; readonly bytes: Uint8Array }
  | {
      readonly ok: 'printed'
      readonly source: string
      readonly named: readonly NamedPart[]
    }

const failure = (error: unknown): SongFileResult => {
  if (error instanceof SongFileError) return { ok: false, problem: error.reason }
  if (error instanceof NotAScoreError) return { ok: false, problem: 'not-a-score' }
  if (error instanceof XmlError || error instanceof MxlError || error instanceof MidiFileError)
    return { ok: false, problem: 'broken' }
  throw error
}

export function readMidiSong(
  bytes: Uint8Array,
  name: string,
  choice: MidiImportChoice,
): SongFileResult {
  try {
    return { ok: true, ...songOfMidi(bytes, name, choice) }
  } catch (error) {
    return failure(error)
  }
}

const looksLikeXml = (text: string) => /^\uFEFF?\s*</.test(text)

export async function readSongFile(file: {
  readonly name: string
  readonly size: number
  arrayBuffer(): Promise<ArrayBuffer>
}): Promise<ReadFileResult> {
  if (file.size > MOST_BYTES) return { ok: false, problem: 'too-large' }
  try {
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (isMidiFile(bytes)) return { ok: 'midi', bytes }
    const scoreText = isZip(bytes) ? await unzipScore(bytes) : new TextDecoder().decode(bytes)
    if (!looksLikeXml(scoreText)) return { ok: false, problem: 'not-a-score' }
    const text = isMscx(scoreText) ? mscxToMusicXml(scoreText) : scoreText
    const read = songOfMusicXml(text, file.name)
    if (read.named && read.named.length > 0)
      return { ok: 'printed', source: text, named: read.named }
    return { ok: true, ...read }
  } catch (error) {
    return failure(error)
  }
}

export function readXmlSong(
  source: string,
  name: string,
  concert: ReadonlySet<number>,
): SongFileResult {
  try {
    return { ok: true, ...songOfMusicXml(source, name, concert) }
  } catch (error) {
    return failure(error)
  }
}
