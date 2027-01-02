import { expect, it } from 'vitest'
import { note, noteParam, type Hands, type Letter, type Voicing } from '@piano/music'
import { qualityParams } from '@/shared/lib'
import { framedChord } from './chord-range'
import { chordKeys, type ChordView } from './chord-view'

const view = (letter: Letter, voicing: Voicing, hands: Hands): ChordView => ({
  root: noteParam(note(letter)),
  ...qualityParams('maj7'),
  voicing,
  inversion: 0,
  hands,
})

it.each<[Letter, Voicing, Hands]>([
  ['C', 'close', 'rh'],
  ['B', 'drop2', 'rh'],
  ['B', 'close', 'both'],
  ['A', 'drop3', 'both'],
])('keeps every key of %s %s in sight on two octaves, %s', (letter, voicing, hands) => {
  const chord = view(letter, voicing, hands)
  const keys = chordKeys(chord)
  const { low, high } = framedChord(chord, 'two', null)
  expect(Math.min(...keys)).toBeGreaterThanOrEqual(low)
  expect(Math.max(...keys)).toBeLessThanOrEqual(high)
})
