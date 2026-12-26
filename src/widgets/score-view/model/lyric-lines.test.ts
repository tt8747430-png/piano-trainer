import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, type Piece } from '@/entities/piece'
import { lineWords, lyricLines, type LyricLine, type SungWords } from './lyric-lines'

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

describe('where the lines of a song break', () => {
  const song = (music: { lines: string[]; notes: string; lyrics: string }) => {
    const piece: Piece = {
      id: 'upbeat',
      kind: 'song',
      title: 'Upbeat',
      key: 'C',
      meter: '3/4',
      tempo: 80,
      pattern: 'r1',
      lines: music.lines,
      lyrics: [music.lyrics],
      staves: [{ notes: music.notes }],
      leadSheet: true,
    }
    return lyricLines(arrangePiece(piece, ownChoice(piece), catalogPatterns))
  }
  const AMAZING = {
    lines: ['{verse} _@1 C C', 'F G'],
    notes: 'G4/1 | C5/2 E5/1 | D5/2 C5/1 | A4/2 G4/1 | G4/3',
    lyrics: 'A- maz- ing grace! That saved a wretch',
  }

  it('gives an upbeat’s words to the line they begin', () => {
    expect(song(AMAZING).map((line) => lineWords(line))).toEqual([
      'Amazing grace!',
      'That saved a wretch',
    ])
  })

  it('starts the line at its upbeat, without a chord of its own', () => {
    const [first, second] = song(AMAZING)
    expect(second?.from).toBe(second?.words[0]?.[0]?.at)
    expect(first?.to).toBe(second?.from)
    expect(second?.segments[0]?.chord).toBeNull()
  })

  it('takes a chord that changes on the upbeat along', () => {
    const [first, second] = song({ ...AMAZING, lines: ['{verse} _@1 C C@2 G@1', 'F G'] })
    expect(first?.segments.filter(({ chord }) => chord !== null)).toHaveLength(1)
    expect(second?.segments.filter(({ chord }) => chord !== null)).toHaveLength(3)
  })

  it('gives a phrase’s last word to the line it ends', () => {
    expect(
      song({ ...AMAZING, lyrics: 'We sing for joy a- gain. Now praise' }).map((line) =>
        lineWords(line),
      ),
    ).toEqual(['We sing for joy again.', 'Now praise'])
  })

  it('gives the song’s last word to its line when only chords follow', () => {
    const [first, second] = song({ ...AMAZING, lyrics: 'We sing for joy a- gain.' })
    expect(first && lineWords(first)).toBe('We sing for joy again.')
    expect(second?.sung).toBe(false)
  })

  it('leaves a name with a capital where its phrase is', () => {
    expect(
      song({ ...AMAZING, lyrics: 'A- maz- ing love God is with us' }).map((line) =>
        lineWords(line),
      ),
    ).toEqual(['Amazing love God', 'is with us'])
  })
})
