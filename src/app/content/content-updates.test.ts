import { describe, expect, it } from 'vitest'
import {
  createBrowserContentCache,
  fetchContentUpdates,
  type ContentKind,
  type ContentRemote,
} from '@/shared/api/content'
import { applyKeptContent, startContentUpdates } from './content-updates'

describe('startContentUpdates', () => {
  it('brings only the rows whose published version differs from the one the app ships', async () => {
    const asked: string[] = []
    const remote: ContentRemote = {
      versions: async () => ({
        ok: true,
        value: [
          { kind: 'progression', id: 'cadence', version: 'fixture-progression-cadence' },
          { kind: 'lesson', id: 'first-sounds', version: 'fixture-lesson' },
          { kind: 'piece', id: 'house', version: 'newer' },
        ],
      }),
      bodies: async (kind: ContentKind, ids: readonly string[]) => {
        asked.push(...ids.map((id) => `${kind} ${id}`))
        return { ok: true, value: [] }
      },
    }
    let run: () => void = () => undefined
    const stop = startContentUpdates({
      remote,
      cache: createBrowserContentCache(undefined),
      tabs: new EventTarget(),
      later: (check) => {
        run = check
      },
    })
    run()
    await expect.poll(() => asked).toStrictEqual(['piece house'])
    stop()
  })

  it('keeps what it had when the connection is lost halfway, never half of a release', async () => {
    const cache = createBrowserContentCache(undefined)
    const old = { kind: 'piece', id: 'withdrawn', version: '1', body: {} } as const
    await cache.change({ put: [old], remove: [] })
    let asked = 0
    const remote: ContentRemote = {
      versions: async () => ({
        ok: true,
        value: [
          { kind: 'course', id: 'new-course', version: '1' },
          { kind: 'lesson', id: 'its-lesson', version: '1' },
        ],
      }),
      bodies: async (kind, ids) => {
        asked += 1
        return asked === 1
          ? { ok: true, value: ids.map((id) => ({ kind, id, version: '1', body: {} })) }
          : { ok: false, reason: 'offline' }
      },
    }
    const answer = await fetchContentUpdates({ remote, cache, bundled: () => undefined })
    expect(answer.ok).toBe(false)
    expect(await cache.all()).toEqual([old])
  })
})

describe('a row kept from before a new release', () => {
  const kept = { kind: 'piece', id: 'house', version: 'older', over: 'before', body: {} } as const

  it('gives way to the newer one the app ships', async () => {
    const cache = createBrowserContentCache(undefined)
    await cache.change({ put: [kept], remove: [] })
    expect(await applyKeptContent(cache)).toBe(0)
  })

  it('is fetched again if it is still the published one', async () => {
    const cache = createBrowserContentCache(undefined)
    await cache.change({ put: [kept], remove: [] })
    const row = { kind: 'piece', id: 'house', version: 'older' } as const
    await fetchContentUpdates({
      remote: {
        versions: async () => ({ ok: true, value: [row] }),
        bodies: async () => ({ ok: true, value: [{ ...row, body: { now: true } }] }),
      },
      cache,
      bundled: () => 'now',
    })
    expect(await cache.all()).toEqual([{ ...row, over: 'now', body: { now: true } }])
  })
})
