import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { ReactNode } from 'react'
import { blankProgression, catalogProgressionItems } from '@/entities/progression-library'
import type { ContentEditingPort } from '@/shared/api/content-editing'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { useProgressionDraft } from './use-progression-draft'

const done = () => Promise.resolve({ ok: true, value: undefined } as const)
const EMPTY: ContentEditingPort = {
  published: () => Promise.resolve({ ok: true, value: null }),
  create: done,
  drafts: () => Promise.resolve({ ok: true, value: [] }),
  draft: () => Promise.resolve({ ok: true, value: null }),
  saveDraft: done,
  discardDraft: done,
  publish: () => Promise.resolve({ ok: true, value: '1' }),
  versions: () => Promise.resolve({ ok: true, value: [] }),
  restore: done,
  unpublish: done,
  remove: done,
}
const wrapper = ({ children }: { children: ReactNode }) => (
  <ContentEditingProvider editing={EMPTY}>{children}</ContentEditingProvider>
)

it.each([
  ['a blank with nothing saved', blankProgression('gone', ''), true],
  ['one that comes with the app', catalogProgressionItems()[0], false],
])('knows whether %s is missing', async (_, progression, missing) => {
  if (!progression) throw new Error('no progressions')
  const { result } = await renderHook(() => useProgressionDraft(progression), { wrapper })
  await expect.poll(() => result.current.load.state).toBe('ready')
  expect(result.current.missing).toBe(missing)
})
