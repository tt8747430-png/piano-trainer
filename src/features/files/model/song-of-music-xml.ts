import {
  flowOf,
  readSharedSong,
  renameFlow,
  savedHeader,
  songTitle,
  TITLE_MAX,
  type SharedSong,
  writeDraft,
} from '@/entities/piece'
import {
  MxlError,
  MxlTooLargeError,
  NotAScoreError,
  OldMuseScoreError,
  readMusicXml,
  XmlError,
  type NamedPart,
  type ReadScore,
} from '@/shared/lib/musicxml'
import { MidiFileError, MidiFileTooLongError } from '@/shared/lib/read-midi-file'
import { draftOfScore } from './draft-of-score'
import type { LeftCounts } from './left-kinds'

export interface ReadSong {
  readonly song: SharedSong
  readonly leftOut: LeftCounts
  readonly named?: readonly NamedPart[]
}

export const MOST_NOTES = 20_000

export type SongFileProblem =
  'not-read' | 'not-a-score' | 'old-musescore' | 'too-large' | 'broken' | 'different-players'

interface FailedRead {
  readonly ok: false
  readonly file?: string
}

export type SongFileResult =
  | ({ readonly ok: true } & ReadSong)
  | (FailedRead & { readonly problem: SongFileProblem })
  | (FailedRead & { readonly problem: 'broken'; readonly thrown: unknown })

export type RefusedFile = Exclude<SongFileResult, { readonly ok: true }>

export function refusalOf(error: unknown): RefusedFile {
  if (error instanceof NotAScoreError) return { ok: false, problem: 'not-a-score' }
  if (error instanceof OldMuseScoreError) return { ok: false, problem: 'old-musescore' }
  if (error instanceof MidiFileTooLongError || error instanceof MxlTooLargeError)
    return { ok: false, problem: 'too-large' }
  if (error instanceof XmlError || error instanceof MxlError || error instanceof MidiFileError)
    return { ok: false, problem: 'broken' }
  return { ok: false, problem: 'broken', thrown: error }
}

export function readSafely(read: () => SongFileResult): SongFileResult {
  try {
    return read()
  } catch (error) {
    return refusalOf(error)
  }
}

const wordsOfFile = (fileName: string): string => {
  const name = fileName.replace(/\.[^.]+$/, '').trim()
  if (/\s/.test(name)) return name
  const words = name.replace(/[-_]+/g, ' ').trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export const titleOf = (title: string | undefined, fileName: string): string =>
  songTitle((title?.trim() || wordsOfFile(fileName)).slice(0, TITLE_MAX)) ??
  fileName.slice(0, TITLE_MAX)

export const songOfMusicXml = (
  text: string,
  fileName: string,
  concert: ReadonlySet<number> = new Set(),
): SongFileResult => readSafely(() => songOfScore(readMusicXml(text, concert), fileName))

function songOfScore(score: ReadScore, fileName: string): SongFileResult {
  if (score.notes.length > MOST_NOTES) return { ok: false, problem: 'too-large' }
  const { draft, leftOut } = draftOfScore(score)
  const title = titleOf(score.title, fileName)
  const header = savedHeader({
    subtitle: score.subtitle,
    composer: score.composer,
    opus: score.opus,
    lyricist: score.lyricist,
    arranger: score.arranger,
    translator: score.translator,
    copyright: score.rights,
    source: score.source,
  })
  const song = readSharedSong({ ...writeDraft(header ? { ...draft, header } : draft), title })
  if (!song) return { ok: false, problem: 'broken' }
  const music = score.movement
    ? renameFlow(song.music, flowOf(song.music).id, score.movement)
    : song.music
  return { ok: true, song: { ...song, music }, leftOut, named: score.named }
}
