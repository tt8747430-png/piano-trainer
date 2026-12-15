import { netResult, type NetResult } from '../network'

export const CONTENT_KINDS = [
  'piece',
  'lesson',
  'course',
  'journey',
  'catalog',
  'progression',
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

type Ref = readonly [ContentKind, string]

export function createFakeContent({
  away = [],
  refused = [],
  online = () => true,
}: { away?: readonly Ref[]; refused?: readonly Ref[]; online?: () => boolean } = {}): ContentPort {
  const name = (kind: ContentKind, id: string) => `${kind} ${id}`
  const missing = new Set(away.map(([kind, id]) => name(kind, id)))
  const denied = new Set(refused.map(([kind, id]) => name(kind, id)))
  return {
    has: (kind, id) => !missing.has(name(kind, id)) && !denied.has(name(kind, id)),
    ensure: async (kind, id) => {
      const ref = name(kind, id)
      if (!missing.has(ref) && !denied.has(ref)) return ON_DEVICE
      return netResult(
        async () => {
          if (denied.has(ref)) throw Object.assign(new Error(ref), { status: 404 })
          missing.delete(ref)
        },
        { online },
      )
    },
  }
}
