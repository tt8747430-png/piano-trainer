import { describe, expect, it } from 'vitest'
import { readLyrics, writeLyrics } from './lyrics'

const said = (text: string) =>
  readLyrics(text).map((sung) => sung && [sung.text, sung.chorus === true])

describe('chorus words in a verse', () => {
  it('stand between two stars, over held and silent notes too', () => {
    expect(said('Night *Glo- ri- a_ ~ Lord* now')).toEqual([
      ['Night', false],
      ['Glo', true],
      ['ri', true],
      ['a', true],
      null,
      null,
      ['Lord', true],
      ['now', false],
    ])
  })

  it.each(['Night *Glo- ri- a_ ~ Lord* now', '*Amen*', '*Al- le- lu- ia__*', '*A* ~ men *so*'])(
    'are written as they were read: %s',
    (text) => {
      expect(writeLyrics(readLyrics(text))).toBe(text)
    },
  )

  it('leaves a star that belongs to the word alone', () => {
    const verse = [
      { text: '*', hyphen: false, held: 0 },
      { text: 'word*', hyphen: true, held: 0 },
      { text: '*note', hyphen: false, held: 1, chorus: true as const },
      null,
    ]
    expect(readLyrics(writeLyrics(verse))).toEqual(verse)
  })
})
