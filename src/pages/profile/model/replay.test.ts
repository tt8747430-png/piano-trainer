import { describe, expect, it } from 'vitest'
import { replayHref } from './replay'

const HREF = '/play/exercise/hanon?root=C&mode=wait&tempo=60'

describe('playing a saved run again', () => {
  it('takes the tempo asked for and keeps the rest', () => {
    expect(replayHref(HREF, { tempo: 68 })).toBe('/play/exercise/hanon?root=C&mode=wait&tempo=68')
  })

  it('loops the bars with the mistakes', () => {
    expect(replayHref(HREF, { bars: { first: 1, last: 3 } })).toBe(`${HREF}&loop=2-4`)
  })
})
