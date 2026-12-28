import { describe, expect, it } from 'vitest'
import { beatsPerBar, TICKS_PER_BEAT, type Meter } from '@piano/music'
import { writtenBar } from './beats'
import { spellRests, voiceGrid } from './rhythm'

const written = (meter: Meter, from: number, to: number, beats = beatsPerBar(meter)) => {
  const bar = writtenBar([{ beats: 0 }, { beats }], 1, meter).beats
  const span = { start: from * TICKS_PER_BEAT, end: to * TICKS_PER_BEAT }
  return spellRests(span, { meter, bar, grid: voiceGrid([], meter, bar.ticks) })
    .map(({ duration }) => `${duration.value}${'.'.repeat(duration.dots)}`)
    .join(' ')
}

describe('how a silence is written as rests', () => {
  it('shows every beat of a bar in three', () => {
    expect(written('3/4', 1, 3)).toBe('4 4')
    expect(written('3/4', 0, 2)).toBe('4 4')
    expect(written('3/2', 2, 6)).toBe('2 2')
    expect(written('3/8', 1 / 3, 1)).toBe('8 8')
  })

  it('writes half a bar of four as one rest, and only on its own half', () => {
    expect(written('4/4', 2, 4)).toBe('2')
    expect(written('4/4', 0, 2)).toBe('2')
    expect(written('4/4', 1, 3)).toBe('4 4')
    expect(written('4/4', 1, 4)).toBe('4 2')
    expect(written('4/4', 0, 3)).toBe('2 4')
    expect(written('12/8', 2, 4)).toBe('2.')
  })

  it('finishes the beat before the next one starts', () => {
    expect(written('4/4', 1.5, 4)).toBe('8 2')
    expect(written('4/4', 0, 1.5)).toBe('4 8')
    expect(written('4/4', 0.25, 1)).toBe('16 8')
    expect(written('4/4', 0, 0.75)).toBe('8.')
    expect(written('4/4', 0.25, 0.75)).toBe('16 16')
  })

  it('writes two eighths at the start of a compound beat as one rest, and later ones apart', () => {
    expect(written('6/8', 0, 2 / 3)).toBe('4')
    expect(written('6/8', 1 / 3, 1)).toBe('8 8')
    expect(written('6/8', 1, 2)).toBe('4.')
    expect(written('9/8', 1, 3)).toBe('4. 4.')
  })

  it('shows each beat of an irregular or a short bar', () => {
    expect(written('5/4', 1, 5)).toBe('4 4 4 4')
    expect(written('4/4', 0, 2, 3)).toBe('4 4')
  })
})
