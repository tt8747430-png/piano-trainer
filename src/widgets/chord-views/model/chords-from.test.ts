import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { BUILT_IN_PATTERNS } from '@/entities/pattern'
import type { ChartPiece } from '@/entities/piece'
import { arrangePiece, ownChoice } from '@/features/practice'
import type { Performance } from '@/shared/lib/arrangement'
import { chordNear } from './chords-from'

const B = TICKS_PER_BEAT

/** A song of 4/4 bars in C, played as the Player plays it, the repeats taken. */
function song(...lines: string[]): Performance {
  const piece: ChartPiece = {
    id: 'my-1',
    kind: 'song',
    title: 'Morning',
    key: 'C',
    meter: '4/4',
    tempo: 90,
    pattern: 'r1',
    sections: [{ kind: 'verse', lines }],
  }
  return arrangePiece(piece, ownChoice(piece), BUILT_IN_PATTERNS, { unfold: true })
}

describe('chordNear', () => {
  const twice = song('C G C Am')

  it('finds a chord where it next starts from a tick, else where it first does', () => {
    const at = (symbol: string, tick: number) => twice.chords[chordNear(twice, symbol, tick) ?? -1]
    expect(at('C', 0)?.startTick).toBe(0)
    expect(at('C', (5 * B) / 12)?.startTick).toBe(8 * B)
    expect(at('C', (25 * B) / 3)?.startTick).toBe(0)
    expect(chordNear(twice, 'D', 0)).toBeNull()
  })
})
