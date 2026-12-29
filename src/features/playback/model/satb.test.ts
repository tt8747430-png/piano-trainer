import { expect, it } from 'vitest'
import { C_MAJOR } from '@piano/music'
import { voicingShown } from './marks'

const G = { symbol: 'G', hands: 'G2 | D4 G4 B4' }
const texts = (shown: ReturnType<typeof voicingShown>) =>
  [...shown.keys].toSorted((a, b) => a - b).map((key) => shown.marks?.get(key)?.text)

it('names a voicing’s keys B T A S only where the voices are named', () => {
  expect(texts(voicingShown(G, { key: C_MAJOR, satb: true }))).toEqual(['B', 'T', 'A', 'S'])
  expect(texts(voicingShown(G, { key: C_MAJOR }))).not.toContain('S')
})
