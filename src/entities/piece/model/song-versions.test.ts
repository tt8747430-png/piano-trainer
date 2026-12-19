import { describe, expect, it } from 'vitest'
import { changesOf } from './music-changes'
import { isVersionRef, publishedOfVersion, songVersionsOf } from './song-versions'

describe('published versions', () => {
  it('names a published version by its id', () => {
    expect(publishedOfVersion('built:choir')).toBe('choir')
    expect(isVersionRef('built:choir')).toBe(true)
    expect(isVersionRef('v3')).toBe(true)
    expect(isVersionRef('choir')).toBe(false)
  })

  it('keeps your edits of a published version, and only with their changes', () => {
    const read = songVersionsOf(
      {
        list: [
          { id: 'built:choir', name: 'choir', changes: {} },
          { id: 'built:solo', name: 'solo', params: {} },
          { id: 'v2', name: 'Mine', params: {} },
        ],
        opens: 'built:choir',
      },
      changesOf,
    )
    expect(read?.list.map((each) => each.id)).toEqual(['built:choir', 'v2'])
    expect(read?.opens).toBe('built:choir')
    expect(read?.next).toBe(3)
  })
})
