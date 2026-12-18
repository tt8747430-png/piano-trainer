import { type NetResult } from '../network'

const CONTENT_KINDS = [
  'piece',
  'lesson',
  'course',
  'journey',
  'catalog',
  'progression',
  'pattern',
  'exercise',
  'collection',
  'template',
  'style',
  'figure',
  'document',
  'group',
] as const
export type ContentKind = (typeof CONTENT_KINDS)[number]

export const isContentKind = (value: string): value is ContentKind =>
  CONTENT_KINDS.some((kind) => kind === value)

export interface ContentPort {
  has(kind: ContentKind, id: string): boolean
  ensure(kind: ContentKind, id: string): Promise<NetResult<void>>
}

const ON_DEVICE: NetResult<void> = { ok: true, value: undefined }

export function filesContent(): ContentPort {
  return { has: () => true, ensure: async () => ON_DEVICE }
}
