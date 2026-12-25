import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import {
  arrangePiece,
  flowCasts,
  focusFlow,
  originalWith,
  ownChoice,
  splitFlow,
  type ChartPiece,
} from '@/entities/piece'
import { readMidiFile } from '@/shared/lib/read-midi-file'
import { movementMidiFiles } from './export-midi'

const SUITE: ChartPiece = {
  id: 'suite',
  kind: 'song',
  title: 'Suite',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G', '{chorus} F C'],
  staves: [{ notes: 'C5/4 | G4/4 | F4/4 | E4/4' }],
}

describe('MIDI of a song in movements', () => {
  it('writes one file per movement, each with its own notes', () => {
    const music = splitFlow(SUITE, 2)
    const names = { staff: () => 'Staff', rh: 'Right hand', lh: 'Left hand' }
    const files = movementMidiFiles(
      flowCasts(music).map((cast) => {
        const movement = originalWith(SUITE, focusFlow(music, cast.id))
        return {
          performance: arrangePiece(movement, ownChoice(movement), catalogPatterns),
          title: 'Suite',
          tempo: 80,
          names,
          fileName: `Suite ${cast.id}`,
        }
      }),
    )
    expect(files.map((file) => file.name)).toEqual(
      flowCasts(music).map((cast) => `Suite ${cast.id}.mid`),
    )
    const melody = files.map((file) =>
      readMidiFile(file.data)
        .parts.filter((part) => part.name === 'Staff')
        .flatMap((part) => part.notes.map((n) => n.key)),
    )
    expect(melody).toEqual([
      [72, 67],
      [65, 64],
    ])
  })
})
