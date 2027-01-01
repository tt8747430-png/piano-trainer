import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createSupabasePublicLibrary } from '@/shared/api/public-library'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { PublicLibraryProvider } from '@/shared/lib/public-library'
import { usePublish } from './use-publish'

const WALTZ = { kind: 'song', sourceId: 'song-1', title: 'Waltz', meta: {}, body: {} } as const

it('never takes a song for unpublished while what is published could not be read', async () => {
  let works = false
  const library = {
    ...createSupabasePublicLibrary(() => Promise.reject(new Error('no server'))),
    mine: () =>
      Promise.resolve(
        works ? ({ ok: true, value: [] } as const) : ({ ok: false, reason: 'failed' } as const),
      ),
  }
  const { result, act } = await renderHook(() => usePublish(WALTZ, () => undefined), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <SignedIn>
        <PublicLibraryProvider library={library}>{children}</PublicLibraryProvider>
      </SignedIn>
    ),
  })
  await expect.poll(() => result.current.state).toBe('failed')
  works = true
  await act(() => result.current.readAgain())
  await expect.poll(() => result.current.state).toBe('unpublished')
})
