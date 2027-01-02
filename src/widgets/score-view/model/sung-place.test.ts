import { expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, type Piece } from '@/entities/piece'
import { beatCells } from '@/features/playback'
import { beatSpan } from './beat-span'
import { lineWords, lyricLines } from './lyric-lines'
import { sungPlace } from './sung-place'

const piece = (lines: string[], lyrics: string[], bars: number): Piece => ({
  id: 'verses',
  kind: 'song',
  title: 'Verses',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines,
  lyrics,
  staves: [{ notes: Array.from({ length: bars }, () => 'C5/4').join(' | ') }],
  leadSheet: true,
})

function wordsSung(song: Piece): (readonly [string, string])[] {
  const performance = arrangePiece(song, ownChoice(song), catalogPatterns, { unfold: true })
  const lines = lyricLines(performance)
  const cells = beatCells(performance)
  return performance.bars.map(({ startTick }, bar) => {
    const place = sungPlace(
      performance,
      lines,
      { bar, ...beatSpan(performance, cells, { bar, beat: 0, startTick }) },
      null,
    )
    return [
      place?.kind === 'line' ? lineWords(place.line, place.verse) : '',
      place?.coming ? lineWords(place.coming.line, place.coming.verse) : '',
    ]
  })
}

it('sings the second verse the second time round, and the refrain’s one verse every time', () => {
  const song = piece(['{verse} |: C F', '{chorus} G C :|'], ['One two Sing out', 'Three four'], 4)
  expect(wordsSung(song)).toEqual([
    ['One two', 'Sing out'],
    ['One two', 'Sing out'],
    ['Sing out', 'Three four'],
    ['Sing out', 'Three four'],
    ['Three four', 'Sing out'],
    ['Three four', 'Sing out'],
    ['Sing out', ''],
    ['Sing out', ''],
  ])
})

it('keeps the second verse in a second ending on the same line', () => {
  const song = piece(['{verse} |: C F [1 G :| [2 C'], ['One two three', 'Four five ~ six'], 4)
  expect(wordsSung(song).map(([now]) => now)).toEqual([
    ...Array.from({ length: 3 }, () => 'One two three'),
    ...Array.from({ length: 3 }, () => 'Four five six'),
  ])
})
