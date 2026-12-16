import type { MethodBookId } from '@/entities/book/@x/piece'
import type { CollectionPlan } from '../model/types'
import bozheSpasibo from './bozhe-spasibo'
import calledToPlay from './called-to-play'
import calledToPlayTwo from './called-to-play-2'
import gorshkov from './gorshkov'
import hymns from './hymns'
import learningSongs from './learning-songs'
import studies from './studies'
import worship from './worship'

export const SONG_COLLECTION_PLANS: readonly CollectionPlan[] = [
  learningSongs,
  bozheSpasibo,
  calledToPlay,
  calledToPlayTwo,
  hymns,
  worship,
  gorshkov,
]

export const METHOD_BOOK_PLANS: Readonly<Record<MethodBookId, CollectionPlan>> = {
  'called-to-play': studies,
  'called-to-play-2': calledToPlayTwo,
  'seven-types': hymns,
  gorshkov,
}

export const COLLECTION_PLANS: readonly CollectionPlan[] = [...SONG_COLLECTION_PLANS, studies]
