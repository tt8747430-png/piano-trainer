import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT, type SpelledNote } from '@/shared/lib/music'
import { notate, scoreToMei } from '@/shared/lib/notation'
import { engraveMei } from './toolkit'

const chord = (
  hand: 'rh' | 'lh',
  tones: readonly (readonly [number, SpelledNote['letter'], 0 | 1, 1 | 2 | 3 | 4 | 5])[],
) =>
  scoreToMei(
    notate({
      key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
      meter: '4/4',
      bars: [{ startTick: 0, beats: 4 }],
      notes: tones.map(([key, letter, accidental, finger]) => ({
        midi: midi(key),
        spelled: { letter, accidental },
        hand,
        finger,
        startTick: 0,
        durationTicks: 2 * TICKS_PER_BEAT,
      })),
      chords: [],
    }),
    { fingers: true },
  )

const stacked = async (mei: string) => {
  const [svg = ''] = await engraveMei(mei, { scale: 1 })
  const drawn = new DOMParser().parseFromString(svg, 'image/svg+xml')
  return [...drawn.querySelectorAll('g.fing > text')]
    .map((text) => ({
      finger: text.textContent.trim(),
      x: Number(text.getAttribute('x')),
      y: Number(text.getAttribute('y')),
    }))
    .sort((a, b) => a.y - b.y)
}

it.each([
  {
    hand: 'rh',
    tones: [
      [66, 'F', 1, 1],
      [69, 'A', 0, 2],
      [72, 'C', 0, 4],
      [74, 'D', 0, 5],
    ],
    column: ['5', '4', '2', '1'],
  },
  {
    hand: 'lh',
    tones: [
      [42, 'F', 1, 5],
      [45, 'A', 0, 3],
      [48, 'C', 0, 2],
      [50, 'D', 0, 1],
    ],
    column: ['1', '2', '3', '5'],
  },
] as const)(
  'stacks the fingers of a chord with a second in one column ($hand)',
  async ({ hand, tones, column }) => {
    const fingers = await stacked(chord(hand, tones))
    expect(fingers.map(({ finger }) => finger)).toEqual(column)
    expect(new Set(fingers.map(({ x }) => x)).size).toBe(1)
  },
)
