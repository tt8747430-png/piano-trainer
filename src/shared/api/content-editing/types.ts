import type { Catalogs } from '@/shared/lib/content-source'
import type { ContentKind } from '../content'
import type { NetResult } from '../network'

export const DRAFTED_KINDS = [
  'piece',
  'lesson',
  'course',
  'journey',
  'catalog',
  'progression',
] as const satisfies readonly ContentKind[]
type DraftedKind = (typeof DRAFTED_KINDS)[number]

export interface ContentDraft {
  readonly body: unknown
  readonly meta: Readonly<Record<string, unknown>>
  readonly updatedAt: string
}

export interface DraftListing {
  readonly kind: DraftedKind
  readonly id: string
  readonly title: unknown
  readonly updatedAt: string
  readonly published: boolean
}

export interface KeptVersion {
  readonly version: string
  readonly publishedAt: string
}

export interface PublishedSource {
  readonly rev: number | null
  readonly text?: { readonly source: string; readonly catalogs: Catalogs }
}

interface Publishing {
  readonly after: readonly string[]
  readonly source?: PublishedSource
}

export const followsDraft = (updatedAt: string, after: readonly string[]): boolean =>
  after.some((each) => each === updatedAt || Date.parse(each) === Date.parse(updatedAt))

export interface ContentEditingPort {
  published(kind: ContentKind, id: string): Promise<NetResult<unknown>>
  publishedAmong(kind: ContentKind, ids: readonly string[]): Promise<NetResult<readonly string[]>>
  create(
    kind: ContentKind,
    id: string,
    draft: Pick<ContentDraft, 'body' | 'meta'>,
  ): Promise<NetResult<void>>
  drafts(): Promise<NetResult<readonly DraftListing[]>>
  draft(kind: ContentKind, id: string): Promise<NetResult<ContentDraft | null>>
  saveDraft(
    kind: ContentKind,
    id: string,
    draft: ContentDraft,
    after: readonly string[],
  ): Promise<NetResult<void>>
  discardDraft(kind: ContentKind, id: string, after?: readonly string[]): Promise<NetResult<void>>
  publish(kind: ContentKind, id: string, publishing: Publishing): Promise<NetResult<string>>
  kept(kind: ContentKind, id: string, version: string): Promise<NetResult<unknown>>
  versions(kind: ContentKind, id: string): Promise<NetResult<readonly KeptVersion[]>>
  restore(
    kind: ContentKind,
    id: string,
    version: string,
    source?: PublishedSource,
  ): Promise<NetResult<void>>
  unpublish(kind: ContentKind, id: string): Promise<NetResult<void>>
  remove(kind: ContentKind, id: string): Promise<NetResult<void>>
}

export const DRAFT_CHANGED = 'draft-changed'
export const SOURCE_UNPUBLISHED = 'source-unpublished'
export const SOURCE_UNWRITABLE = 'source-unwritable'
export const LISTED_UNPUBLISHED = 'listed-unpublished'
