import {
  readSharedSong,
  savedHeader,
  songTitle,
  TITLE_MAX,
  type SharedSong,
} from '@/entities/piece'
import { writeDraft } from '@/features/edit-score'
import { readMusicXml, type NamedPart } from '@/shared/lib/musicxml'
import { draftOfScore, type LeftCounts } from './draft-of-score'

export interface ReadSong {
  readonly song: SharedSong
  readonly leftOut: LeftCounts
  readonly named?: readonly NamedPart[]
}

export const MOST_NOTES = 20_000

export class SongFileError extends Error {
  override readonly name = 'SongFileError'
  readonly reason: 'not-a-score' | 'too-large' | 'broken'
  constructor(reason: 'not-a-score' | 'too-large' | 'broken') {
    super(reason)
    this.reason = reason
  }
}

export const titleOf = (title: string | undefined, fileName: string): string =>
  songTitle((title?.trim() || fileName.replace(/\.[^.]+$/, '')).slice(0, TITLE_MAX)) ??
  fileName.slice(0, TITLE_MAX)

export function songOfMusicXml(
  text: string,
  fileName: string,
  concert: ReadonlySet<number> = new Set(),
): ReadSong {
  const score = readMusicXml(text, concert)
  if (score.notes.length > MOST_NOTES) throw new SongFileError('too-large')
  const { draft, leftOut } = draftOfScore(score)
  const title = titleOf(score.title, fileName)
  const header = savedHeader({
    composer: score.composer,
    lyricist: score.lyricist,
    arranger: score.arranger,
    translator: score.translator,
    copyright: score.rights,
    source: score.source,
  })
  let song: SharedSong | null
  try {
    song = readSharedSong({ ...writeDraft(header ? { ...draft, header } : draft), title })
  } catch {
    song = null
  }
  if (!song) throw new SongFileError('broken')
  return { song, leftOut, named: score.named }
}
