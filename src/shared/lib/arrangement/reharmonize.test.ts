import { describe, expect, it } from 'vitest'
import { beatsToTicks, chordSymbol, midi, note, parseChordSymbol } from '@/shared/lib/music'
import { reharmonize } from './reharmonize'
import type { Chart, ChartBar, ChartChord, HandNote } from './types'

const chord = (symbol: string, beats: number): ChartChord => ({
  ...parseChordSymbol(symbol),
  beats,
})
const hand = (key: number, name: Parameters<typeof note>[0], at: number): HandNote => ({
  midi: midi(key),
  spelled: note(name),
  startTick: beatsToTicks(at),
  durationTicks: beatsToTicks(2),
})
const chart = (...bars: ChartBar[]): Chart => ({
  key: { tonic: note('C'), minor: false },
  meter: '4/4',
  sections: [{ lines: [bars] }],
})
const barOf = (written: Chart, index: number) => written.sections[0]?.lines[0]?.[index]
const symbols = (bar: ChartBar | undefined) => bar?.chords.map(chordSymbol)

const WRITTEN = chart(
  {
    chords: [chord('C', 4)],
    beats: 4,
    hands: {
      rh: [hand(76, 'E', 0), hand(67, 'G', 0), hand(74, 'D', 2)],
      lh: [hand(36, 'C', 0)],
    },
  },
  { chords: [chord('Am', 4)], beats: 4, hands: { lh: [hand(45, 'A', 0)] } },
  { chords: [chord('F', 4)], beats: 4, hands: { rh: [hand(77, 'F', 0)] } },
)

describe('reharmonize', () => {
  const changed = reharmonize(
    WRITTEN,
    chart(
      { chords: [chord('C', 2), chord('C7', 2)], beats: 4 },
      { chords: [chord('Am7', 4)], beats: 4 },
      { chords: [chord('F', 4)], beats: 4 },
    ),
  )

  it('gives a changed bar the new chords, the tune on top and the left hand to the pattern', () => {
    const first = barOf(changed, 0)
    expect(symbols(first)).toEqual(['C', 'C7'])
    expect(first?.hands?.rh?.map((each) => each.midi)).toEqual([76, 74])
    expect(first?.hands?.lh).toBeUndefined()
  })

  it('leaves a bar with no written right hand to the pattern', () => {
    const second = barOf(changed, 1)
    expect(symbols(second)).toEqual(['Am7'])
    expect(second?.hands).toBeUndefined()
  })

  it('keeps a bar whose chords stay as written', () => {
    expect(barOf(changed, 2)).toBe(barOf(WRITTEN, 2))
  })
})
