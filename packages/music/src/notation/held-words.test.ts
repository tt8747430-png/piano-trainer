import { expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT, type NoteLyrics } from '@piano/music'
import { scoreToMei } from './mei'
import { notate } from './notate'

const HELD = '\u200b'

const sung = (text: string, held = 0): NoteLyrics => [{ text, hyphen: false, held }]

interface Sung {
  readonly at: number
  readonly beats?: number
  readonly lyrics?: NoteLyrics
}

const written = (notes: readonly Sung[], options: Parameters<typeof scoreToMei>[1] = {}) => {
  const mei = scoreToMei(
    notate({
      key: C_MAJOR,
      meter: '4/4',
      bars: [0, 1, 2].map((bar) => ({ startTick: bar * 4 * TICKS_PER_BEAT, beats: 4 })),
      notes: notes.map(({ at, beats = 1, lyrics }) => ({
        midi: midi(72),
        spelled: { letter: 'C', accidental: 0 },
        hand: 'rh',
        startTick: at * TICKS_PER_BEAT,
        durationTicks: beats * TICKS_PER_BEAT,
        ...(lyrics ? { lyrics } : {}),
      })),
      chords: [],
    }),
    options,
  )
  return mei.split(/(?=<note )/).flatMap((note) => {
    const tick = /xml:id="n-treble-(\d+)-/.exec(note)?.[1]
    return [
      ...note.matchAll(/<verse [^>]*n="(\d)"[^>]*>.*?<syl([^>]*?)(?:\/>|>(.*?)<\/syl>)/g),
    ].map(
      ([, line, attrs = '', text = '']) =>
        `${Number(tick) / TICKS_PER_BEAT} ${line}: ${text}${attrs.includes('con="u"') ? '_' : ''}`,
    )
  })
}

it('ends the line of a held word at the last note it is held over', () => {
  expect(
    written([{ at: 0, lyrics: sung('men', 2) }, { at: 1 }, { at: 2 }, { at: 3 }, { at: 4 }]),
  ).toEqual(['0 1: men_', '3 1: '])
})

it('counts a note tied over the barline once', () => {
  expect(
    written([{ at: 0, lyrics: sung('men', 1) }, { at: 2, beats: 4 }, { at: 6 }, { at: 7 }]),
  ).toEqual(['0 1: men_', '6 1: '])
})

it('needs no end where the next word begins', () => {
  expect(
    written([{ at: 0, lyrics: sung('men', 1) }, { at: 1 }, { at: 2, lyrics: sung('so') }]),
  ).toEqual(['0 1: men_', '2 1: so'])
})

it('goes on with the line of a word held over from the bars before', () => {
  const notes = [{ at: 2, lyrics: sung('men', 3) }, { at: 3 }, { at: 4 }, { at: 5 }, { at: 6 }]
  expect(written(notes, { bars: { from: 1, to: 3 } })).toEqual([`4 1: ${HELD}_`, '6 1: '])
})
