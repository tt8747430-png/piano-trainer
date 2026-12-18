import { describe, expect, it } from 'vitest'
import type { PieceMusic } from './music'
import { isVersionRef, publishedOfVersion, songVersionsOf } from './song-versions'

const music: PieceMusic = { key: 'C', meter: '4/4', tempo: 90, pattern: 'r1', sections: [] }
const readMusic = (saved: unknown) => (saved === undefined ? null : music)

describe('published versions', () => {
  it('names a published version by its id', () => {
    expect(publishedOfVersion('built:choir')).toBe('choir')
    expect(isVersionRef('built:choir')).toBe(true)
    expect(isVersionRef('v3')).toBe(true)
    expect(isVersionRef('choir')).toBe(false)
  })

  it('keeps your edits of a published version, and only with their music', () => {
    const read = songVersionsOf(
      {
        list: [
          { id: 'built:choir', name: 'choir', music: {} },
          { id: 'built:solo', name: 'solo', params: {} },
          { id: 'v2', name: 'Mine', params: {} },
        ],
        opens: 'built:choir',
      },
      readMusic,
    )
    expect(read?.list.map((each) => each.id)).toEqual(['built:choir', 'v2'])
    expect(read?.opens).toBe('built:choir')
    expect(read?.next).toBe(3)
  })
})
