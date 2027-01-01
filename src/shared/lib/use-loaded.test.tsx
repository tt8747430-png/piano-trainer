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

it('keeps what it has read when reading again fails, and says which question it answers', async () => {
  let online = true
  const kept = { memory: createVisitMemory<string>(), source: {} }
  const loads = new Map(
    ['ana', 'bo'].map((name) => [
      name,
      (): Promise<NetResult<string>> =>
        Promise.resolve(online ? { ok: true, value: name } : { ok: false, reason: 'offline' }),
    ]),
  )
  const failing = (): Promise<NetResult<string>> => Promise.resolve({ ok: false, reason: 'failed' })
  const { result, act, rerender } = await renderHook(
    (props?: { name: string }) => {
      const name = props?.name ?? 'ana'
      return useLoaded(loads.get(name) ?? failing, { ...kept, name })
    },
    { initialProps: { name: 'ana' } },
  )
  await expect.poll(() => result.current.loaded).toEqual({ kind: 'ready', value: 'ana' })
  online = false
  await act(() => result.current.reload())
  expect(result.current.loaded).toEqual({ kind: 'ready', value: 'ana' })
  await rerender({ name: 'bo' })
  await expect
    .poll(() => result.current)
    .toMatchObject({ answered: true, loaded: { kind: 'failed', reason: 'offline' } })
})
