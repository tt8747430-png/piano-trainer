import { expect, it, vi } from 'vitest'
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

async function draftThatFailsOnce() {
  const sent = vi.fn<ContentEditingPort['saveDraft']>(done)
  sent.mockResolvedValueOnce({ ok: false, reason: 'offline' })
  const publish = vi.fn<ContentEditingPort['publish']>(EMPTY.publish)
  const editing = { ...EMPTY, saveDraft: sent, publish }
  const progression = catalogProgressionItems()[0]
  if (!progression) throw new Error('no progressions')
  const { result, act } = await renderHook(() => useProgressionDraft(progression), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ContentEditingProvider editing={editing}>{children}</ContentEditingProvider>
    ),
  })
  await expect.poll(() => result.current.load.state).toBe('ready')
  await act(() => result.current.save(progression))
  await expect.poll(() => result.current.saved, { timeout: 3000 }).toBe('offline')
  return { result, act, sent, publish }
}

it('saves a change made offline as soon as the connection is back', async () => {
  const { result, sent } = await draftThatFailsOnce()
  window.dispatchEvent(new Event('online'))
  await expect.poll(() => result.current.saved).toBe('saved')
  expect(sent).toHaveBeenCalledTimes(2)
})

it('sends a change that was not saved before it publishes', async () => {
  const { result, act, sent, publish } = await draftThatFailsOnce()
  await act(async () => void (await result.current.publish()))
  expect(sent).toHaveBeenCalledTimes(2)
  expect(publish).toHaveBeenCalledOnce()
})
