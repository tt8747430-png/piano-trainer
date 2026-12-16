import type { MethodBookId } from '@/entities/book/@x/piece'
import { isPiece, type Collection, type Piece } from '../model/types'
import bozheSpasibo from './bozhe-spasibo'
import calledToPlay from './called-to-play'
import calledToPlayTwo from './called-to-play-2'
import gorshkov from './gorshkov'
import hymns from './hymns'
import learningSongs from './learning-songs'
import studies from './studies'
import worship from './worship'

export const SONG_COLLECTIONS: readonly Collection[] = [
  learningSongs,
  bozheSpasibo,
  calledToPlay,
  calledToPlayTwo,
  hymns,
  worship,
  gorshkov,
]

export const METHOD_BOOK_PIECES: Readonly<Record<MethodBookId, Collection>> = {
  'called-to-play': studies,
  'called-to-play-2': calledToPlayTwo,
  'seven-types': hymns,
  gorshkov,
}

export const COLLECTIONS: readonly Collection[] = [...SONG_COLLECTIONS, studies]

export const PIECES: readonly Piece[] = COLLECTIONS.flatMap(
  (collection) => collection.entries,
).filter(isPiece)
