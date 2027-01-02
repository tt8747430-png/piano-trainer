import { afterEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { SharedSong } from '@/entities/piece'
import { useShareSong } from './use-share-song'

const HOST_TAKES = 14 * 1024

const LONG: SharedSong = {
  title: 'Suite',
  music: {
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: Array.from({ length: 4000 }, (_, at) => `{verse} C G (${(at * 7919).toString(36)})`),
  },
}

afterEach(() => vi.restoreAllMocks())

it('asks the server for a short address, however long the song in the link is', async () => {
  const sent: string[] = []
  Object.defineProperty(navigator, 'share', {
    configurable: true,
    value: ({ url }: { url: string }) => {
      sent.push(url)
      return Promise.resolve()
    },
  })
  const { result } = await renderHook(() => useShareSong())
  result.current({ kind: 'music', song: LONG })
  await expect.poll(() => sent.length).toBe(1)
  const [link = ''] = sent
  const [asked = ''] = link.split('#')
  expect(link.length).toBeGreaterThan(HOST_TAKES)
  expect(asked.length).toBeLessThan(HOST_TAKES)
  Reflect.deleteProperty(navigator, 'share')
})
