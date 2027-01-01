import { describe, expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT, type NoteLyrics } from '@piano/music'
import { NOTATION_STYLE, type NotationStyle } from './beams'
import { scoreToMei } from './mei'
import { notate } from './notate'

const BAR = 4 * TICKS_PER_BEAT
const word = (text: string, chorus = false) => ({
  text,
  hyphen: false,
  held: 0,
  ...(chorus ? { chorus: true as const } : {}),
})

const written = (
  words: readonly NoteLyrics[],
  style: Partial<NotationStyle> = {},
  options: Parameters<typeof scoreToMei>[1] = {},
) => {
  const score = notate({
    key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
    meter: '4/4',
    bars: words.map((_, i) => ({ startTick: i * BAR, beats: 4 })),
    notes: words.map((lyrics, i) => ({
      midi: midi(72),
      spelled: { letter: 'C' as const, accidental: 0 as const },
      hand: 'rh' as const,
      startTick: i * BAR,
      durationTicks: BAR,
      lyrics,
    })),
    chords: [],
  })
  const mei = scoreToMei(score, { ...options, style: { ...NOTATION_STYLE, ...style } })
  return [...mei.matchAll(/<verse [^>]*>(?:<label>(.*?)<\/label>)?<syl([^>]*)>(.*?)<\/syl>/g)].map(
    ([, number, attrs = '', text = '']) =>
      `${number ? `${number} ` : ''}${text}${attrs.includes('italic') ? ' (italic)' : ''}`,
  )
}

const VERSES = [
  [word('one'), word('two')],
  [word('more'), word('words')],
]

describe('verse numbers', () => {
  it('stand where each verse starts, also after an upbeat only one verse sings', () => {
    expect(written(VERSES)).toEqual(['1. one', '2. two', 'more', 'words'])
    expect(written([[word('O')], ...VERSES])[0]).toBe('1. O')
  })

  it('stand on every system, or nowhere, when the layout says so', () => {
    const systems = { systemStarts: [1] }
    expect(written(VERSES, { verseNumbers: 'start' }, systems)[2]).toBe('more')
    expect(written(VERSES, { verseNumbers: 'system' }, systems)).toEqual([
      '1. one',
      '2. two',
      '1. more',
      '2. words',
    ])
    expect(written(VERSES, { verseNumbers: 'never' })[0]).toBe('one')
  })

  it('are not written again on a page that starts inside the verse', () => {
    expect(written(VERSES, {}, { bars: { from: 1, to: 2 } })).toEqual(['more', 'words'])
  })

  it('typed into the first syllable stand before it like the ones that are added', () => {
    const typed = [[word('1.O,'), word('2. O,')], [word('3.')]]
    expect(written(typed)).toEqual(['1. O,', '2. O,', '3.'])
    expect(written(typed, { verseNumbers: 'never' })).toEqual(['1. O,', '2. O,', '3.'])
  })

  it('are left off a single verse', () => {
    expect(written([[word('one')]])).toEqual(['one'])
  })
})

describe('chorus and translated lines', () => {
  it('are italic, have no number and are not counted', () => {
    expect(written([[word('one'), word('sing', true), word('two')]])).toEqual([
      '1. one',
      'sing (italic)',
      '2. two',
    ])
    expect(written([[word('one'), word('eins'), word('two')]], { translations: [2] })).toEqual([
      '1. one',
      'eins (italic)',
      '2. two',
    ])
  })

  it('numbers a verse that starts after the chorus on the same line', () => {
    expect(written([[word('Sing', true)], ...VERSES])).toEqual([
      'Sing (italic)',
      '1. one',
      '2. two',
      'more',
      'words',
    ])
  })
})
