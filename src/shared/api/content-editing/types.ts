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

interface ContentDraft {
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

export interface ContentEditingPort {
  published(kind: ContentKind, id: string): Promise<NetResult<unknown>>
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
    draft: Pick<ContentDraft, 'body' | 'meta'>,
  ): Promise<NetResult<void>>
  discardDraft(kind: ContentKind, id: string): Promise<NetResult<void>>
  publish(kind: ContentKind, id: string, sourceRev?: number): Promise<NetResult<string>>
  versions(kind: ContentKind, id: string): Promise<NetResult<readonly KeptVersion[]>>
  restore(
    kind: ContentKind,
    id: string,
    version: string,
    sourceRev?: number,
  ): Promise<NetResult<void>>
  unpublish(kind: ContentKind, id: string): Promise<NetResult<void>>
  remove(kind: ContentKind, id: string): Promise<NetResult<void>>
}

export const SOURCE_UNPUBLISHED = 'source-unpublished'
export const SOURCE_UNWRITABLE = 'source-unwritable'
export const LISTED_UNPUBLISHED = 'listed-unpublished'
