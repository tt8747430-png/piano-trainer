import { expect, it } from 'vitest'
import { note } from '@piano/music'
import { modes } from './jonny'

it('plays the modes with the hands one octave apart', () => {
  const { notes } = modes({ root: note('D') })
  const keys = (hand: string) => notes.filter((each) => each.hand === hand).map(({ midi }) => midi)
  expect(keys('lh').map((key) => key + 12)).toEqual(keys('rh'))
})
