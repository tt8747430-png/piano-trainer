import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createSupabaseAdmin, type AdminPort, type FeatureSwitch } from '@/shared/api/admin'
import type { NetResult } from '@/shared/api/network'
import { AdminProvider } from '@/shared/lib/admin'
import { useSwitchEdits } from './use-switch-edits'

const JAM: FeatureSwitch = { key: 'jam', label: 'Jam', state: 'nobody', groups: [] }
const SAVED = [JAM]
const DONE = { ok: true, value: undefined } as const
const OFFLINE = { ok: false, reason: 'offline' } as const

it.each([
  ['the saved state', [OFFLINE], 'nobody'],
  ['the last state that was saved', [DONE, OFFLINE], 'everyone'],
] as const)('goes back to %s when a change is not saved', async (_, outcomes, state) => {
  const answers: NetResult<void>[] = [...outcomes]
  const admin: AdminPort = {
    ...createSupabaseAdmin(() => Promise.reject(new Error('No server in a test'))),
    saveSwitch: () => Promise.resolve(answers.shift() ?? OFFLINE),
  }
  const told: NetResult<void>[] = []
  const { result, act } = await renderHook(
    () => useSwitchEdits(SAVED, (answer) => void told.push(answer)),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <AdminProvider admin={admin}>{children}</AdminProvider>
      ),
    },
  )
  const pressed = outcomes.length === 1 ? (['groups'] as const) : (['everyone', 'groups'] as const)
  for (const next of pressed) await act(() => result.current.save({ ...JAM, state: next }))
  await expect.poll(() => told.length).toBe(outcomes.length)
  expect(result.current.switches[0]?.state).toBe(state)
})
