import { type NetResult } from '../network'
import { lessonTextsReady } from './bundled'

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
  return {
    has: () => true,
    ensure: async (kind) => {
      if (kind !== 'lesson') return ON_DEVICE
      try {
        await lessonTextsReady()
        return ON_DEVICE
      } catch {
        return { ok: false, reason: 'offline' }
      }
    },
  }
}
