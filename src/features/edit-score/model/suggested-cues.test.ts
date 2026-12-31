import { expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { singleStaff } from '@piano/music/notation'
import { suggestedCues } from './suggested-cues'

const draft = readDraft({
  key: 'C',
  meter: '4/4',
  tempo: 60,
  pattern: 'r1',
  lines: ['{verse} C C C C Reh C C C'],
  staves: [
    { name: 'Alto', clef: 'treble', notes: 'C5/4 | r/4 | r/4 | r/4 | r/4 | r/4 | C5/4' },
    { name: 'Tenor', clef: 'treble', notes: 'C5/4 | r/4 | r/4 | r/4 | r/4 | D5/4 | C5/4' },
    { name: 'Bass', clef: 'bass', notes: 'C3/4 | r/4 | r/4 | r/4 | D3/2 C3/2 | C3/4 | C3/4' },
  ],
  leadSheet: true,
})
const [alto, tenor, bass] = [singleStaff(0), singleStaff(1), singleStaff(2)]
const search = { staff: alto, others: [tenor, bass], cues: [], seconds: 20, fromRehearsal: false }

it.each([
  ['a rest as long as asked', {}, [{ first: 4, last: 5, seconds: 20, from: [bass, tenor] }]],
  ['a rest shorter than asked', { seconds: 21 }, []],
  ['a rest counted from the rehearsal mark', { fromRehearsal: true }, []],
  [
    'a short rest after the rehearsal mark',
    { fromRehearsal: true, seconds: 8 },
    [{ first: 4, last: 5, seconds: 8, from: [bass, tenor] }],
  ],
  [
    'a part already cued there',
    { cues: [{ staff: alto, from: bass, first: 4, last: 5 }], seconds: 5 },
    [],
  ],
])('suggests cues before a player comes in after %s', (_, change, found) => {
  expect(suggestedCues(draft, { ...search, ...change })).toEqual(found)
})
