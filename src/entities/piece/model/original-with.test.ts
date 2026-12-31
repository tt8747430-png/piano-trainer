import { expect, it } from 'vitest'
import { hasFlows } from './flows'
import { originalWith } from './content-record'
import { musicOf } from './music'
import type { ChartPiece } from './types'

const FULL: ChartPiece = {
  id: 'song',
  kind: 'song',
  title: 'Song',
  titleEn: 'A song',
  key: 'C',
  meter: '4/4',
  timeSymbol: true,
  tempo: 80,
  tempoText: 'Andante',
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'C5/4', lh: 'C3/4' },
  ossia: { rh: 'E5/4' },
  handSpans: { rh: [{ kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '1' } }] },
  ossiaSpans: { rh: [{ kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '1' } }] },
  lyrics: ['La'],
  playback: { accentStress: 60 },
  flow: { id: 'f1', before: [], after: [] },
}
const BARE = { key: 'G', meter: '3/4', tempo: 100, pattern: 'r2', lines: ['{verse} G'] } as const

it('leaves nothing of the old music on a song given new music, slurs of the hands included', () => {
  const given = originalWith(FULL, BARE)
  expect(musicOf(given)).toEqual(BARE)
  expect(given).toMatchObject({ id: 'song', title: 'Song', titleEn: 'A song' })
  expect(hasFlows(given)).toBe(false)
})
