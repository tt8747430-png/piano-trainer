import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { NoGroups } from '@/shared/lib/groups/testing/no-groups'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { useGroupsData } from './use-groups-data'

afterEach(() => vi.restoreAllMocks())

it('reads the groups again when the network returns, and keeps them when it goes', async () => {
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  const answer = () =>
    Promise.resolve(
      navigator.onLine
        ? ({ ok: true, value: [] } as const)
        : ({ ok: false, reason: 'offline' } as const),
    )
  const { result, act } = await renderHook(() => useGroupsData(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <SignedIn>
        <NoGroups answers={{ groups: answer, shared: answer }}>{children}</NoGroups>
      </SignedIn>
    ),
  })
  await expect.poll(() => result.current.data.kind).toBe('failed')
  online.mockReturnValue(true)
  await act(() => void window.dispatchEvent(new Event('online')))
  await expect.poll(() => result.current.data.kind).toBe('ready')
  online.mockReturnValue(false)
  await act(async () => {
    window.dispatchEvent(new Event('offline'))
    await answer()
  })
  expect(result.current.data.kind).toBe('ready')
  await act(async () => {
    result.current.reload()
    await answer()
  })
  expect(result.current.data.kind).toBe('ready')
})
