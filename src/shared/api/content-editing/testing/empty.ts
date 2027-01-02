import type { ContentEditingPort } from '../types'

const done = () => Promise.resolve({ ok: true, value: undefined } as const)
export const EMPTY_CONTENT_EDITING: ContentEditingPort = {
  published: () => Promise.resolve({ ok: true, value: null }),
  publishedAmong: (_, ids) => Promise.resolve({ ok: true, value: ids }),
  create: done,
  drafts: () => Promise.resolve({ ok: true, value: [] }),
  draft: () => Promise.resolve({ ok: true, value: null }),
  saveDraft: done,
  discardDraft: done,
  publish: () => Promise.resolve({ ok: true, value: '1' }),
  kept: () => Promise.resolve({ ok: true, value: null }),
  versions: () => Promise.resolve({ ok: true, value: [] }),
  restore: done,
  unpublish: done,
  remove: done,
}
