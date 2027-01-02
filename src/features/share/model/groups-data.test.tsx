import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { Account, AuthGateway } from '@/shared/api/auth'
import { AccountProvider } from '@/shared/lib/account'
import { createUnsynced, signedOut } from '@/shared/lib/account/testing/ports'
import { NoGroups } from '@/shared/lib/groups/testing/no-groups'
import { SignedIn } from '@/shared/lib/account/testing/signed-in'
import { useGroupsData } from './use-groups-data'

afterEach(() => vi.restoreAllMocks())

const learner = (id: string): Account => ({
  id,
  email: `${id}@example.com`,
  name: id,
  role: 'learner',
})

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

it('never shows one account the groups of the account before it', async () => {
  const group = {
    id: 'g1',
    name: 'Choir',
    picture: '',
    paint: '',
    mine: true,
    inviteCode: '',
    inviteOpen: false,
    members: 1,
  }
  let answering = true
  const groups = () =>
    answering
      ? Promise.resolve({ ok: true, value: [group] } as const)
      : Promise.resolve({ ok: false, reason: 'offline' } as const)
  const shared = () => Promise.resolve({ ok: true, value: [] } as const)
  const sync = createUnsynced()
  const signIn: ((account: Account | null) => void)[] = []
  const auth: AuthGateway = {
    ...signedOut,
    current: () => Promise.resolve(learner('one')),
    onChange: (listener) => {
      signIn.push(listener)
      return () => undefined
    },
  }
  const { result, act } = await renderHook(() => useGroupsData(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <AccountProvider auth={auth} sync={sync} onSwitched={() => undefined}>
        <NoGroups answers={{ groups, shared }}>{children}</NoGroups>
      </AccountProvider>
    ),
  })
  await expect.poll(() => result.current.data.kind).toBe('ready')
  answering = false
  await act(() => signIn.forEach((tell) => tell(learner('two'))))
  await expect.poll(() => result.current.data.kind).toBe('failed')
})
