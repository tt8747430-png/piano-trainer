import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { NetResult } from '@/shared/api/network'
import { useLoaded } from './use-loaded'
import { createVisitMemory } from './visit-memory'

it('loads again when the network returns after an offline failure', async () => {
  let online = false
  const load = (): Promise<NetResult<string>> =>
    Promise.resolve(online ? { ok: true, value: 'read' } : { ok: false, reason: 'offline' })
  const kept = { memory: createVisitMemory<string>(), source: {} }
  const { result, act } = await renderHook(() => useLoaded(load, kept).loaded.kind)
  await expect.poll(() => result.current).toBe('failed')
  online = true
  await act(() => void window.dispatchEvent(new Event('online')))
  await expect.poll(() => result.current).toBe('ready')
})
