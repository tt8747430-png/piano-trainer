import { expect, it } from 'vitest'
import { TICKS_PER_BEAT, type Meter } from '@piano/music'
import { barsOf, musicToSave, readDraft } from '@/entities/piece'
import { barLength, setBarLengths } from './bars'

const songIn = (meter: Meter) =>
  readDraft({ key: 'C', meter, tempo: 80, pattern: 'r1', lines: ['{verse} C C'] })

it.each<[Meter, number, number, number]>([
  ['4/4', 4, 3, 3],
  ['2/2', 2, 1, 2],
  ['3/8', 3, 2, 2 / 3],
  ['6/8', 6, 5, 5 / 3],
  ['12/8', 12, 9, 3],
  ['6/4', 6, 4, 4],
  ['5/8', 5, 4, 2],
])('counts and sets a bar of %s in its own note values', (meter, whole, units, beats) => {
  const draft = songIn(meter)
  expect(barLength(draft, 0)).toMatchObject({ units: whole, written: whole })
  const next = setBarLengths(draft, { from: 0, to: 0 }, units)
  expect(barLength(next, 0)?.units).toBe(units)
  expect(barsOf(next)[0]?.bar.ticks).toBe(beats * TICKS_PER_BEAT)
})

it.each<Meter>(['2/4', '6/8', '4/4', '12/8', '12/4'])(
  'never makes a bar of %s longer than a song can save',
  (meter) => {
    const draft = songIn(meter)
    const most = barLength(draft, 0)?.most ?? 0
    const next = setBarLengths(draft, { from: 0, to: 0 }, most + 5)
    expect(barLength(next, 0)?.units).toBe(most)
    expect(musicToSave(next)).not.toBeNull()
  },
)
