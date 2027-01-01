import type { Catalogs } from '@/shared/lib/content-source'

export interface Work {
  readonly source: string
  readonly catalogs: Catalogs
  readonly alignedTo: string
}

export function workAfterSave(now: Work, sent: Work, saved: Catalogs): Work {
  const translated = now.catalogs !== sent.catalogs || now.alignedTo !== sent.alignedTo
  return translated ? now : { source: now.source, catalogs: saved, alignedTo: sent.source }
}
