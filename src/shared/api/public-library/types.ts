import type { NetResult } from '../network'

export const DESCRIPTION_MAX = 500

export type ReportOutcome = 'sent' | 'already'

export type PublicSort = 'new' | 'saved' | 'rated'

export const PUBLIC_TYPES = ['original', 'arrangement', 'other'] as const
export type PublicType = (typeof PUBLIC_TYPES)[number]
export const isPublicType = (value: unknown): value is PublicType =>
  PUBLIC_TYPES.some((each) => each === value)

export const PUBLIC_LICENCES = [
  'all-rights-reserved',
  'cc-by',
  'cc-by-sa',
  'public-domain',
] as const
export type PublicLicence = (typeof PUBLIC_LICENCES)[number]
export const isPublicLicence = (value: unknown): value is PublicLicence =>
  PUBLIC_LICENCES.some((each) => each === value)

export const TAGS_MAX = 8

export const RATED_MIN = 3

export const BROWSED_MOST = 100
export const PUBLISH_LIMIT_CODE = 'P0429'

export interface PublicRating {
  readonly average: number
  readonly count: number
}

export type PublicKind = 'song' | 'pattern'

export interface PublicEntryFace {
  readonly id: string
  readonly kind: PublicKind
  readonly title: string
  readonly authorName: string
  readonly authorAvatar: string | null
  readonly saves: number
  readonly publishedAt: string
  readonly rating: PublicRating | null
  readonly opening?: string
  readonly openingHand?: string
  readonly meta: {
    readonly key?: string
    readonly meter?: string
    readonly rh?: string
    readonly lh?: string
    readonly description?: string
    readonly composer?: string
    readonly type?: PublicType
    readonly tags?: readonly string[]
    readonly licence?: PublicLicence
  }
}

export interface PublicEntry extends PublicEntryFace {
  readonly authorId: string
}

interface Publication {
  readonly kind: PublicKind
  readonly sourceId: string
  readonly title: string
  readonly authorName: string
  readonly meta: PublicEntry['meta']
  readonly body: unknown
  readonly version: string
}

export interface Published {
  readonly sourceId: string
  readonly id: string
  readonly version: string
  readonly hidden: boolean
}

interface PublicItem {
  readonly entry: PublicEntry
  readonly body: unknown
  readonly ownSource?: string
}

export const REPORT_REASONS = ['not-theirs', 'offensive', 'spam', 'broken'] as const
export type ReportReason = (typeof REPORT_REASONS)[number]

export interface PublicLibrary {
  browse(options: {
    kind: PublicKind
    sort: PublicSort
    query: string
    tag?: string
    author?: string
  }): Promise<NetResult<readonly PublicEntry[]>>
  item(id: string): Promise<NetResult<PublicItem | null>>
  publish(publication: Publication): Promise<NetResult<Published>>
  unpublish(sourceId: string): Promise<NetResult<void>>
  mine(): Promise<NetResult<readonly Published[]>>
  save(id: string): Promise<NetResult<number>>
  report(id: string, reason: ReportReason, note: string): Promise<NetResult<ReportOutcome>>
  rate(id: string, stars: number): Promise<NetResult<PublicRating>>
  myRating(id: string): Promise<NetResult<number | null>>
}
