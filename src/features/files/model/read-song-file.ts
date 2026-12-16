import { dotExtension, FILE_FORMATS } from '@/shared/lib'
import { isMscx, isZip, mscxToMusicXml, unzipScore, type NamedPart } from '@/shared/lib/musicxml'
import { isMidiFile } from '@/shared/lib/read-midi-file'
import { readingProblem, songOfMusicXml, type SongFileResult } from './song-of-music-xml'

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

type ReadFileResult =
  | SongFileResult
  | { readonly ok: 'midi'; readonly bytes: Uint8Array }
  | {
      readonly ok: 'printed'
      readonly source: string
      readonly named: readonly NamedPart[]
    }

const looksLikeXml = (text: string) => /^\uFEFF?\s*</.test(text)

export async function readSongFile(file: {
  readonly name: string
  readonly size: number
  arrayBuffer(): Promise<ArrayBuffer>
}): Promise<ReadFileResult> {
  if (file.size > MOST_BYTES) return { ok: false, problem: 'too-large' }
  const buffer = await file.arrayBuffer().catch(() => null)
  if (buffer === null) return { ok: false, problem: 'not-read' }
  const bytes = new Uint8Array(buffer)
  if (isMidiFile(bytes)) return { ok: 'midi', bytes }
  let text: string
  try {
    const scoreText = isZip(bytes) ? await unzipScore(bytes) : new TextDecoder().decode(bytes)
    if (!looksLikeXml(scoreText)) return { ok: false, problem: 'not-a-score' }
    text = isMscx(scoreText) ? mscxToMusicXml(scoreText) : scoreText
  } catch (error) {
    return { ok: false, problem: readingProblem(error) }
  }
  const read = songOfMusicXml(text, file.name)
  if (read.ok && read.named && read.named.length > 0)
    return { ok: 'printed', source: text, named: read.named }
  return read
}
