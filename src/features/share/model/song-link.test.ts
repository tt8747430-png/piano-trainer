import { expect, it } from 'vitest'
import { songLinkData } from './song-link'

it('makes no link whose song is too large to be read back', async () => {
  const verse = `{verse} ${'C G Am F '.repeat(2000)}`
  const music = {
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: Array.from({ length: 80 }, () => verse),
  } as const
  expect(await songLinkData({ title: 'Long', music })).toBeNull()
})
