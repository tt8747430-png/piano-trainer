import { describe, expect, it } from 'vitest'
import { INTERVAL_GROUPS, noteName, PITCH_CLASSES } from '@/shared/lib/music'
import { drawRound } from './draw'

const INTERVALS_ASKED = Object.values(INTERVAL_GROUPS).flat()

describe('an interval round', () => {
  it('never asks for a double sharp or a double flat', () => {
    const doubled = INTERVALS_ASKED.flatMap((interval) =>
      PITCH_CLASSES.flatMap((pc) => {
        const question = drawRound(
          { kind: 'intervals', drill: 'entry', intervals: [interval], ways: ['up'] },
          { index: 0, random: () => pc / PITCH_CLASSES.length + 0.001 },
        )
        if (question.mode !== 'build-interval') throw new Error('an interval is asked')
        const notes = [question.lowNote, question.highNote]
        return notes.some((note) => Math.abs(note.accidental) > 1)
          ? [`${interval}: ${notes.map(noteName).join('–')}`]
          : []
      }),
    )
    expect(doubled).toEqual([])
  })
})
