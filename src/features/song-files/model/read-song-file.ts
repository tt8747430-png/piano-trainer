import { isZip, MxlError, NotAScoreError, unzipMusicXml, XmlError } from '@/shared/lib/musicxml'
import { isMidiFile, MidiFileError } from '@/shared/lib/read-midi-file'
import { songOfMidi, type MidiImportChoice } from './song-of-midi'
import { songOfMusicXml, SongFileError, type ReadSong } from './song-of-music-xml'

export const MOST_BYTES = 20 * 1024 * 1024

export const SONG_FILE_TYPES = [
  '.musicxml',
  '.mxl',
  '.xml',
  '.mid',
  '.midi',
  'application/vnd.recordare.musicxml+xml',
  'application/vnd.recordare.musicxml',
  'audio/midi',
  'audio/x-midi',
].join(',')

export type SongFileProblem = SongFileError['reason']

type SongFileResult =
  ({ readonly ok: true } & ReadSong) | { readonly ok: false; readonly problem: SongFileProblem }

type ReadFileResult = SongFileResult | { readonly ok: 'midi'; readonly bytes: Uint8Array }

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
    const text = isZip(bytes) ? await unzipMusicXml(bytes) : new TextDecoder().decode(bytes)
    if (!looksLikeXml(text)) return { ok: false, problem: 'not-a-score' }
    return { ok: true, ...songOfMusicXml(text, file.name) }
  } catch (error) {
    return failure(error)
  }
}
