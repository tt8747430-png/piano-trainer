import {
  readSharedSong,
  savedHeader,
  songTitle,
  TITLE_MAX,
  type SharedSong,
} from '@/entities/piece'
import { writeDraft } from '@/features/score-editor'
import { readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore, type LeftCounts } from './draft-of-score'

export interface ReadSong {
  readonly song: SharedSong
  readonly leftOut: LeftCounts
}

export const MOST_NOTES = 20_000

export class SongFileError extends Error {
  override readonly name = 'SongFileError'
  constructor(readonly reason: 'not-a-score' | 'too-large' | 'broken') {
    super(reason)
  }
}

export const titleOf = (title: string | undefined, fileName: string): string =>
  songTitle((title?.trim() || fileName.replace(/\.[^.]+$/, '')).slice(0, TITLE_MAX)) ??
  fileName.slice(0, TITLE_MAX)

export function songOfMusicXml(text: string, fileName: string): ReadSong {
  const score = readMusicXml(text)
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
  return { song, leftOut }
}
