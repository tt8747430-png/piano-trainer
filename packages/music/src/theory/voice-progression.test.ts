import { expect, it } from 'vitest'
import { spellChord } from './chord'
import { noteName } from './note'
import { chordsNamed } from './testing'
import { voiceProgression } from './voice-progression'

const rightHand = (symbol: string): string => {
  const [chord] = chordsNamed(symbol)
  if (!chord) throw new Error(`no chord ${symbol}`)
  const [hands] = voiceProgression([chord])
  const keys = new Set(hands?.rh.map((key) => key % 12))
  expect(hands?.rh).toHaveLength(keys.size)
  return spellChord(chord.root, chord.quality)
    .filter((tone) => keys.has(tone.pitchClass))
    .map((tone) => noteName(tone.note))
    .join(' ')
}

it.each([
  ['C', 'C E G'],
  ['C7/E', 'C E G B♭'],
  ['C9', 'E G B♭ D'],
  ['C9/E', 'C E G B♭ D'],
  ['Cm11', 'E♭ G B♭ D F'],
  ['Cm13', 'E♭ B♭ D F A'],
  ['C13#11', 'E B♭ D F# A'],
  ['Cm11/F', 'C E♭ B♭ D F'],
  ['C13#11/E', 'E B♭ D F# A'],
])('%s has at most five notes in the right hand, the 5th left out first: %s', (symbol, notes) => {
  expect(rightHand(symbol)).toBe(notes)
})

it.each(['C7alt', 'C13', 'C13/E', 'Cmaj13', 'G7b9#9', 'F#m13/B'])(
  'the right hand plays %s with five fingers, its 3rd and 7th among them',
  (symbol) => {
    const [chord] = chordsNamed(symbol)
    if (!chord) throw new Error(`no chord ${symbol}`)
    const [hands] = voiceProgression([chord])
    const keys = hands?.rh.map((key) => key % 12) ?? []
    expect(keys.length).toBeLessThanOrEqual(5)
    for (const tone of spellChord(chord.root, chord.quality))
      if (tone.role === '3rd' || tone.role === '7th') expect(keys).toContain(tone.pitchClass)
  },
)

it('gives the right hand no sixth key when every tone is altered', () => {
  const [chord] = chordsNamed('C7(b9,#9,#11,b13)')
  if (!chord) throw new Error('unreadable')
  expect(voiceProgression([chord])[0]?.rh).toHaveLength(5)
})
