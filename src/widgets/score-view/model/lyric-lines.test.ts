import { describe, expect, it } from 'vitest'
import { lineWords, type LyricLine, type SungWords } from './lyric-lines'

const line = (...sung: SungWords[]): LyricLine => ({
  section: 0,
  bars: [0],
  from: 0,
  to: 0,
  segments: sung.map((words) => ({ chord: null, from: 0, to: 0, verses: [words] })),
  words: [],
  sung: true,
})

describe('the words of a line', () => {
  it('ends in a hyphen when its last word goes on in the next line', () => {
    expect(lineWords(line({ text: 'my Lord,', goesOn: false }, { text: 'Cu', goesOn: true }))).toBe(
      'my Lord, Cu-',
    )
  })

  it('joins a word sung over two chords', () => {
    expect(lineWords(line({ text: 'Glo', goesOn: true }, { text: 'ria', goesOn: false }))).toBe(
      'Gloria',
    )
  })

  it('keeps the hyphen when nothing is sung on the last chord', () => {
    expect(lineWords(line({ text: 'Glo', goesOn: true }, { text: '', goesOn: false }))).toBe('Glo-')
  })
})
