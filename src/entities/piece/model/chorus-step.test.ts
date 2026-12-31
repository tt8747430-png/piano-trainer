import { describe, expect, it } from 'vitest'
import { readLyrics } from './lyrics'
import { lyricStarsKept } from './chorus-step'

describe('the step that keeps stars typed in lyrics before they marked a chorus', () => {
  it('reads every old verse with its stars as letters, in versions and other staves too', () => {
    const old = { lyrics: ['*Lord have mer- cy*', 'plain words'], key: 'C' }
    const moved = lyricStarsKept({
      ...old,
      words: [{ on: 0, verses: ['A- men*'] }],
      versions: [{ id: 'v', music: old }],
    })
    expect(moved).toEqual({
      lyrics: ['\u2060*Lord have mer- cy*\u2060', 'plain words'],
      key: 'C',
      words: [{ on: 0, verses: ['A- men*\u2060'] }],
      versions: [
        {
          id: 'v',
          music: { lyrics: ['\u2060*Lord have mer- cy*\u2060', 'plain words'], key: 'C' },
        },
      ],
    })
    expect(readLyrics('\u2060*Lord have mer- cy*\u2060')).toEqual([
      { text: '*Lord', hyphen: false, held: 0 },
      { text: 'have', hyphen: false, held: 0 },
      { text: 'mer', hyphen: true, held: 0 },
      { text: 'cy*', hyphen: false, held: 0 },
    ])
  })
})
