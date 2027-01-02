import { type NetResult } from '../network'
import { lessonTextsReady } from './bundled'
import type { ContentKind } from './content-kind'

export interface ContentPort {
  ensure(kind: ContentKind, id: string): Promise<NetResult<void>>
}

const ON_DEVICE: NetResult<void> = { ok: true, value: undefined }

export function filesContent(): ContentPort {
  return {
    ensure: async (kind) => {
      if (kind !== 'lesson') return ON_DEVICE
      try {
        await lessonTextsReady()
        return ON_DEVICE
      } catch {
        return { ok: false, reason: navigator.onLine ? 'failed' : 'offline' }
      }
    },
  }
}
