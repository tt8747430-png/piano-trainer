import { afterEach, expect, it, vi } from 'vitest'
import { createSupabaseChordShare } from './supabase'

afterEach(() => vi.unstubAllGlobals())

const settled = () => new Promise((resolve) => setTimeout(resolve))

it('joins the live sheet once the connection is back, unless the sheet was left', async () => {
  vi.stubGlobal('window', new EventTarget())
  const backend = vi.fn(() => Promise.reject(new TypeError('Failed to fetch')))
  const line = createSupabaseChordShare(backend).open('sheet', {
    onChanged: () => undefined,
    onPlaying: () => undefined,
  })
  await settled()
  expect(backend).toHaveBeenCalledTimes(1)
  window.dispatchEvent(new Event('online'))
  await settled()
  expect(backend).toHaveBeenCalledTimes(2)
  line.close()
  window.dispatchEvent(new Event('online'))
  await settled()
  expect(backend).toHaveBeenCalledTimes(2)
})
