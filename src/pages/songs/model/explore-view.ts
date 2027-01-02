import type { PublicSort } from '@/shared/api/public-library'
import type { SongsFilter } from './songs-filter'

type SongsView = 'library' | 'explore'

type ExploreKind = 'songs' | 'people'
export const EXPLORE_KINDS = ['songs', 'people'] as const satisfies readonly ExploreKind[]

export const EXPLORE_CATEGORIES = [
  'all',
  'classical',
  'folk',
  'pop',
  'hymn',
  'study',
  'patterns',
] as const
export type ExploreCategory = (typeof EXPLORE_CATEGORIES)[number]
export const EXPLORE_TAGS = {
  classical: 'Classical',
  folk: 'Folk',
  pop: 'Pop',
  hymn: 'Hymn',
  study: 'Study',
} as const satisfies Partial<Record<ExploreCategory, string>>

export const EXPLORE_SHELVES = ['new', 'saved', 'rated'] as const satisfies readonly PublicSort[]

interface ExploreView {
  readonly view: SongsView
  readonly kind: ExploreKind
  readonly cat: ExploreCategory
  readonly by: string
  readonly byName: string
  readonly shelf: PublicSort | ''
}

export interface SongsHome extends SongsFilter, ExploreView {}
