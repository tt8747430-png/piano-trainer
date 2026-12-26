import { describe, expect, it } from 'vitest'
import { printedHeader } from './song-facts'

const said = (names: string) => (names === 'Joseph Mohr' ? 'Йозеф Мор' : names)

describe('the header a song prints', () => {
  it('names the people of a saved header in the reader’s language', () => {
    expect(
      printedHeader(
        { title: '', header: { lyricist: 'Joseph Mohr', copyright: 'Joseph Mohr' } },
        said,
      ),
    ).toEqual({ lyricist: 'Йозеф Мор', copyright: 'Joseph Mohr' })
  })

  it('has nothing to print without credits or a header', () => {
    expect(printedHeader({ title: '' }, said)).toBeUndefined()
  })
})
