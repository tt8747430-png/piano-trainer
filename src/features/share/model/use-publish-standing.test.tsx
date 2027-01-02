import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createSupabasePublicLibrary, type PublicLibrary } from '@/shared/api/public-library'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { PublicLibraryProvider } from '@/shared/lib/public-library'
import { usePublish } from './use-publish'

const WALTZ = { kind: 'song', sourceId: 'song-1', title: 'Waltz', meta: {}, body: {} } as const

const noServer = createSupabasePublicLibrary(() => Promise.reject(new Error('no server')))

const publishingWith = (answers: Partial<PublicLibrary>) =>
  renderHook(() => usePublish(WALTZ, () => undefined), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <SignedIn>
        <PublicLibraryProvider library={{ ...noServer, ...answers }}>
          {children}
        </PublicLibraryProvider>
      </SignedIn>
    ),
  })

it('never takes a song for unpublished while what is published could not be read', async () => {
  let works = false
  const { result, act } = await publishingWith({
    mine: () =>
      Promise.resolve(
        works ? ({ ok: true, value: [] } as const) : ({ ok: false, reason: 'failed' } as const),
      ),
  })
  await expect.poll(() => result.current.state).toBe('failed')
  works = true
  await act(() => result.current.readAgain())
  await expect.poll(() => result.current.state).toBe('unpublished')
})

it('stays published when an older list of what is published arrives after it', async () => {
  const lists: (() => void)[] = []
  const { result, act } = await publishingWith({
    mine: () =>
      new Promise((done) => {
        lists.push(() => done({ ok: true, value: [] }))
      }),
    publish: ({ sourceId, version }) =>
      Promise.resolve({ ok: true, value: { sourceId, id: 'public-1', version, hidden: false } }),
  })
  await expect.poll(() => lists.length).toBe(1)
  await act(() => lists[0]?.())
  await expect.poll(() => result.current.state).toBe('unpublished')
  await act(() => result.current.readAgain())
  await act(() => result.current.publish(result.current.face))
  expect(result.current.state).toBe('published')
  await act(() => lists[1]?.())
  expect(result.current.state).toBe('published')
})

it('takes the last message away while it tries again', async () => {
  const { result, act } = await publishingWith({
    mine: () => Promise.resolve({ ok: true, value: [] }),
    publish: () => Promise.resolve({ ok: false, reason: 'failed' }),
    unpublish: () => new Promise(() => undefined),
  })
  await expect.poll(() => result.current.state).toBe('unpublished')
  await act(() => result.current.publish(result.current.face))
  expect(result.current.said).toBe('failed')
  await act(() => void result.current.unpublish())
  expect(result.current.said).toBeNull()
})

it('says a new version stays hidden when an editor has hidden the song', async () => {
  const hidden = { sourceId: WALTZ.sourceId, id: 'public-1', version: 'older', hidden: true }
  const { result, act } = await publishingWith({
    mine: () => Promise.resolve({ ok: true, value: [hidden] }),
    publish: ({ version }) => Promise.resolve({ ok: true, value: { ...hidden, version } }),
  })
  await expect.poll(() => result.current.state).toBe('changed')
  await act(() => result.current.publish(result.current.face))
  expect(result.current.said).toBe('hidden')
})
