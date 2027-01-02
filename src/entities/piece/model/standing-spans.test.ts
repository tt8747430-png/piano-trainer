import { expect, it } from 'vitest'
import type { PieceMusic } from './music'
import type { SavedSpan } from './spans'
import {
  musicWithChanges,
  publishedMusic,
  publishedRenumbered,
  versionChanges,
  versionRenumbered,
} from './version-changes'

const slur = (from: string, to: string): SavedSpan => ({
  kind: 'slur',
  from: { bar: 1, beat: from },
  to: { bar: 1, beat: to },
})
const song = (rh: string, ...spans: readonly SavedSpan[]): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh, lh: 'C3/4' },
  ...(spans.length > 0 ? { handSpans: { rh: spans } } : {}),
})

const TUNE = 'C5/1 D5/1 E5/1 F5/1'

it.each<[string, PieceMusic, PieceMusic, readonly SavedSpan[] | undefined]>([
  [
    'moves to the nearest note left',
    song(TUNE, slur('0', '3')),
    song('r/1 D5/1 E5/1 F5/1'),
    [slur('1', '3')],
  ],
  ['goes when one note is left', song(TUNE, slur('0', '1')), song('r/1 D5/1 E5/1 F5/1'), undefined],
  ['stays on its notes', song(TUNE, slur('1', '2')), song('r/1 D5/1 E5/1 F5/1'), [slur('1', '2')]],
  [
    'stays on a rest it was put on by hand',
    song('C5/1 D5/1 r/1 F5/1', slur('0', '2')),
    song('C5/1 D5/1 E5/1 F5/1'),
    [slur('0', '2')],
  ],
])('a slur of a version whose original changed its notes %s', (_, mine, edited, left) => {
  const original = song(TUNE)
  const moved = versionRenumbered(versionChanges(original, mine), original, edited)
  expect(musicWithChanges(edited, moved)?.handSpans?.rh).toEqual(left)
})

it('a slur of a published version follows the notes too', () => {
  const original = song(TUNE)
  const edited = song('r/1 D5/1 E5/1 F5/1')
  const changes = versionChanges(original, song(TUNE, slur('0', '3')))
  const versions = [{ id: 'v1', name: { en: 'Mine', ru: 'Моя' }, changes }]
  const [version] = publishedRenumbered(versions, original, edited)
  expect(version && publishedMusic({ ...edited, versions }, version)?.handSpans?.rh).toEqual([
    slur('1', '3'),
  ])
})

it('a slur the original gains on a note the version took out is not in the version', () => {
  const original = song(TUNE)
  const edited = song(TUNE, slur('0', '1'))
  const changes = versionChanges(original, song('r/1 D5/1 E5/1 F5/1'))
  const moved = versionRenumbered(changes, original, edited)
  expect(musicWithChanges(edited, moved)?.handSpans?.rh).toBeUndefined()
  const [version] = publishedRenumbered(
    [{ id: 'v1', name: { en: 'Mine', ru: 'Моя' }, changes }],
    original,
    edited,
  )
  expect(
    version && publishedMusic({ ...edited, versions: [version] }, version)?.handSpans?.rh,
  ).toBeUndefined()
})
