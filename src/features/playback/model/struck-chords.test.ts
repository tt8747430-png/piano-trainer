import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { chordsAfter, NO_KEYS } from './struck-chords'

type Stroke = readonly [time: number, key: number, on: boolean]

const down = (time: number, ...keys: number[]): Stroke[] => keys.map((key) => [time, key, true])
const up = (time: number, ...keys: number[]): Stroke[] => keys.map((key) => [time, key, false])

function written(strokes: readonly Stroke[]): number[][] {
  let playing = NO_KEYS
  const chords: number[][] = []
  for (const [time, key, on] of strokes) {
    const next = chordsAfter(playing, { midi: midi(key), on, time })
    playing = next.playing
    if (next.chord) chords.push([...next.chord])
  }
  return chords
}

const C = [48, 52, 55]
const F = [53, 57, 60]

it.each<[string, Stroke[], number[][]]>([
  ['a chord is written once its keys are up', [...down(0, ...C), ...up(900, ...C)], [C]],
  [
    'the next chord may come before the last key is up',
    [...down(0, ...C), ...up(900, 48, 52), ...down(950, ...F), ...up(1000, 55), ...up(1900, ...F)],
    [C, F],
  ],
  [
    'every key of the last chord may still be down for a moment',
    [...down(0, ...C), ...down(900, ...F), ...up(980, ...C), ...up(1900, ...F)],
    [C, F],
  ],
  [
    'a finger that stays down belongs to both chords',
    [...down(0, 48, 52, 55), ...up(900, 52, 55), ...down(950, 53, 57), ...up(1900, 48, 53, 57)],
    [C, [48, 53, 57]],
  ],
  [
    'a rolled chord is one chord',
    [...down(0, 48), ...down(300, 52), ...down(600, 55), ...up(1500, ...C)],
    [C],
  ],
  [
    'a chord played again is written again',
    [...down(0, ...C), ...up(500, ...C), ...down(700, ...C), ...up(1200, ...C)],
    [C, C],
  ],
  [
    'a finger lifted early takes nothing away and adds nothing',
    [...down(0, 48, 52, 55, 58), ...up(600, 58), ...up(900, ...C)],
    [[48, 52, 55, 58]],
  ],
  [
    'a wrong key corrected at once is not in the chord',
    [...down(0, 48, 52), ...down(20, 56), ...up(90, 56), ...down(120, 55), ...up(900, ...C)],
    [C],
  ],
  [
    'a short chord keeps all its keys',
    [...down(0, ...C), ...up(90, 48), ...up(100, 52), ...up(110, 55)],
    [C],
  ],
  [
    'a key added late joins the chord held under it',
    [...down(0, ...C), ...down(700, 58), ...up(1500, ...C, 58)],
    [[48, 52, 55, 58]],
  ],
  ['a key alone is given as it is', [...down(0, 60), ...up(300, 60)], [[60]]],
])('%s', (_, strokes, chords) => {
  expect(written(strokes)).toEqual(chords)
})
