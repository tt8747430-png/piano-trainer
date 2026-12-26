import { describe, expect, it } from 'vitest'
import { midi, note } from '@/shared/lib/music'
import type { TimedMusic } from '@/shared/lib/notation'
import { namesAt, noteColumns } from './staff-taps'

const hit = (columns: ReturnType<typeof noteColumns>, x: number) =>
  columns
    .filter((column) => x >= column.left && x < column.left + column.width)
    .map((column) => column.tick)

describe('the tap areas of the notes on a staff', () => {
  it('give each point to its nearest note alone, however close the notes stand', () => {
    const notes = [59, 74, 89, 103].map((x, i) => ({ tick: i * 120, x }))
    const columns = noteColumns(notes)
    expect(notes.map((note) => hit(columns, note.x))).toEqual([[0], [120], [240], [360]])
  })

  it('reach a full target around a note that stands alone', () => {
    expect(noteColumns([{ tick: 0, x: 100 }])).toEqual([{ tick: 0, left: 78, width: 44 }])
  })
})

it('names a note both hands play an octave apart once', () => {
  const at = (pitch: number, hand: 'lh' | 'rh') => ({
    midi: midi(pitch),
    spelled: note('A'),
    hand,
    startTick: 0,
    durationTicks: 24,
  })
  const music: TimedMusic = {
    key: { tonic: note('C'), minor: false },
    meter: '4/4',
    bars: [{ startTick: 0, beats: 4 }],
    chords: [],
    notes: [at(57, 'lh'), at(69, 'rh')],
  }
  expect(namesAt(music, 0, ({ letter }) => letter)).toBe('A')
})
