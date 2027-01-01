import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { PublicLibrary } from '@/shared/api/public-library'
import { useExploreBrowse } from './use-explore-browse'

const waiting = vi.hoisted((): ((answer: unknown) => void)[] => [])
const library = vi.hoisted(() => ({
  browse: () => new Promise((answer) => waiting.push(answer)),
}))
vi.mock('@/shared/lib/public-library', () => ({ usePublicLibrary: () => library }))

const answered = async (answer: Awaited<ReturnType<PublicLibrary['browse']>>) => {
  await expect.poll(() => waiting.length).toBe(1)
  waiting.pop()?.(answer)
}

it('shows no answer of another category, and says it is loading when it is asked again', async () => {
  const { result, rerender } = await renderHook(
    (props?: { cat: 'folk' | 'patterns' }) =>
      useExploreBrowse({ cat: props?.cat ?? 'folk', sort: 'new', q: '' }),
    { initialProps: { cat: 'folk' } },
  )
  await answered({ ok: true, value: [] })
  await expect.poll(() => result.current.browse.kind).toBe('found')
  await rerender({ cat: 'patterns' })
  expect(result.current.browse.kind).toBe('loading')
  await answered({ ok: false, reason: 'offline' })
  await expect.poll(() => result.current.browse.kind).toBe('failed')
  result.current.retry()
  await expect.poll(() => result.current.browse.kind).toBe('loading')
})
