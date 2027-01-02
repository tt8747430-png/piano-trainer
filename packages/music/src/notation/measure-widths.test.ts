import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT, type Key, type NoteLyrics } from '@piano/music'
import { measureWidths, systemLead } from './measure-widths'
import { notate } from './notate'
import type { TimedMusic } from './types'

const bar = (words: readonly NoteLyrics[]): TimedMusic => ({
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  bars: [{ startTick: 0, beats: 4 }],
  notes: words.map((lyrics, beat) => ({
    midi: midi(72),
    spelled: { letter: 'C', accidental: 0 },
    hand: 'staff',
    staff: 0,
    startTick: beat * TICKS_PER_BEAT,
    durationTicks: TICKS_PER_BEAT,
    lyrics,
  })),
  chords: [],
  staves: [{ clef: 'treble' }],
})

const syllable = (text: string, hyphen = false) => ({ text, hyphen, held: 0 })
const width = (words: readonly NoteLyrics[]) => measureWidths(notate(bar(words)))[0] ?? 0

const SHORT = ['a', 'e', 'i', 'o'].map((text) => [syllable(text)])
const LONG = ['Göt', 'ter', 'fun', 'ken,'].map((text, at) => [syllable(text, at < 3)])

it('gives a bar the room its words need, hyphens included', () => {
  const whole = LONG.map(([each]) => [syllable(each?.text ?? '')])
  expect(width(LONG)).toBeGreaterThan(width(SHORT))
  expect(width(LONG)).toBeGreaterThan(width(whole))
})

it('takes the widest verse, not the sum of them', () => {
  const two = LONG.map(([each], at) => [each ?? null, SHORT[at]?.[0] ?? null])
  expect(width(two)).toBe(width(LONG))
})

it('gives the notes more or less room where the spacing asks for it', () => {
  const eighths = notate(bar([...SHORT, ...SHORT].map(() => [])))
  const [plain = 0] = measureWidths(eighths)
  expect(measureWidths(eighths, 1, true, {}, [1.5])[0]).toBe(plain * 1.5)
  expect(measureWidths(eighths, 1, true, {}, [0.5])[0]).toBeLessThan(plain)
})

it('gives names printed under each other the room of the longest one', () => {
  const score = notate(bar(SHORT))
  const named = (text: string) => measureWidths(score, 1, true, { staff0: { text } })[0]
  expect(named('Soprano 1, Alto')).toBe(named('Soprano 1'))
})

it('opens a line with room for the key signature it prints there', () => {
  const plain = bar(SHORT)
  const inE: Key = { tonic: { letter: 'E', accidental: 0 }, minor: false }
  const keyed = { startTick: 4 * TICKS_PER_BEAT, beats: 4, key: inE }
  const score = notate({ ...plain, bars: [...plain.bars, keyed] })
  const lead = (fifths: number) => 70 + fifths * 14
  expect(systemLead(score)).toBe(lead(0))
  expect(systemLead(score, score.measures[1])).toBe(lead(4))
  const clarinet = notate({ ...plain, staves: [{ clef: 'treble', transposition: 2 }] })
  expect(systemLead(clarinet)).toBe(lead(2))
})
