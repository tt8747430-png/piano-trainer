import { type NetResult } from '../network'
import { lessonTextsReady } from './bundled'
import type { ContentKind } from './content-kind'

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
