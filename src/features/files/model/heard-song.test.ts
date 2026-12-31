import { expect, it } from 'vitest'
import type { ChartPiece } from '@/entities/piece'
import { heardInOrder } from './export-audio'
import { heardSong } from './heard-song'

it('sounds the top staff, a melody or a soprano, with the others', () => {
  const song: ChartPiece = {
    id: 'duet',
    kind: 'song',
    title: 'Duet',
    key: 'C',
    meter: '4/4',
    tempo: 60,
    pattern: 'r1',
    lines: ['{verse} _'],
    staves: [{ notes: 'C5/4' }, { notes: 'E4/4' }],
  }
  const { sounds } = heardInOrder([heardSong(song, 'Duet')])
  const heard = sounds.flatMap((sound) => (sound.kind === 'note' ? [sound.midi] : []))
  expect(heard.toSorted()).toEqual([64, 72])
})
