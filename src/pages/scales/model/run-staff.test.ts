import { expect, it } from 'vitest'
import { noteParam, note, type Hands } from '@piano/music'
import { runStaff } from './run-staff'
import { scaleRunOf } from './scale-run'

const WORDS = {
  tonic: 'tonic',
  leading: 'leading',
  lower: 'lower',
  upper: 'upper',
  characteristic: 'characteristic',
}

it.each<Hands>(['rh', 'lh'])('names the degrees over a run of the %s alone', (hands) => {
  const { music, placed } = scaleRunOf({
    root: noteParam(note('C')),
    kind: 'major',
    start: 1,
    octaves: 1,
    rhythm: 'even',
    hands,
    direction: 'up',
  })
  const named = runStaff(
    music,
    hands === 'lh' ? 'lh' : 'rh',
    placed,
    { tonic: true, tetrachords: true },
    WORDS,
  )
  expect(named.notes.map((each) => each.marks?.text)).toEqual([
    'tonic · lower',
    undefined,
    undefined,
    undefined,
    'upper',
    undefined,
    'leading',
    'tonic',
  ])
})
