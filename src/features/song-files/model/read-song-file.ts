import {
  isMscx,
  isZip,
  mscxToMusicXml,
  MxlError,
  NotAScoreError,
  unzipScore,
  XmlError,
} from '@/shared/lib/musicxml'
import { isMidiFile, MidiFileError } from '@/shared/lib/read-midi-file'
import { songOfMidi } from './song-of-midi'
import { songOfMusicXml, SongFileError, type ReadSong } from './song-of-music-xml'

export const MOST_BYTES = 20 * 1024 * 1024

export const SONG_FILE_TYPES = [
  '.musicxml',
  '.mxl',
  '.xml',
  '.mscz',
  '.mscx',
  '.mid',
  '.midi',
  'application/vnd.recordare.musicxml+xml',
  'application/vnd.recordare.musicxml',
  'application/x-musescore',
  'application/octet-stream',
  'audio/midi',
  'audio/x-midi',
].join(',')

export type SongFileProblem = SongFileError['reason']

type SongFileResult =
  ({ readonly ok: true } & ReadSong) | { readonly ok: false; readonly problem: SongFileProblem }

const looksLikeXml = (text: string) => /^\uFEFF?\s*</.test(text)

export async function readSongFile(file: {
  readonly name: string
  readonly size: number
  arrayBuffer(): Promise<ArrayBuffer>
}): Promise<SongFileResult> {
  if (file.size > MOST_BYTES) return { ok: false, problem: 'too-large' }
  try {
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (isMidiFile(bytes)) return { ok: true, ...songOfMidi(bytes, file.name) }
    const text = isZip(bytes) ? await unzipScore(bytes) : new TextDecoder().decode(bytes)
    if (!looksLikeXml(text)) return { ok: false, problem: 'not-a-score' }
    return {
      ok: true,
      ...songOfMusicXml(isMscx(text) ? mscxToMusicXml(text) : text, file.name),
    }
  } catch (error) {
    if (error instanceof SongFileError) return { ok: false, problem: error.reason }
    if (error instanceof NotAScoreError) return { ok: false, problem: 'not-a-score' }
    if (error instanceof XmlError || error instanceof MxlError || error instanceof MidiFileError)
      return { ok: false, problem: 'broken' }
    throw error
  }
}
