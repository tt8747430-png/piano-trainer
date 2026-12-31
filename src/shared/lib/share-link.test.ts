import { afterEach, expect, it, vi } from 'vitest'
import { shareLink } from './share-link'

afterEach(() => {
  vi.unstubAllGlobals()
})

const shared = async (refusal: string) => {
  const writeText = vi.fn(() => Promise.resolve())
  vi.stubGlobal('window', { location: { origin: 'https://piano.test' } })
  vi.stubGlobal('navigator', {
    share: () => Promise.reject(new DOMException('', refusal)),
    clipboard: { writeText },
  })
  const result = await shareLink({ title: 'Minuet', path: '/play/minuet-g' })
  return { result, copied: writeText.mock.calls.flat() }
}

it('copies the link when the browser refuses to share it', async () => {
  expect(await shared('NotAllowedError')).toEqual({
    result: 'copied',
    copied: ['https://piano.test/play/minuet-g'],
  })
})

it('copies nothing when the share window was closed', async () => {
  expect(await shared('AbortError')).toEqual({ result: null, copied: [] })
})
