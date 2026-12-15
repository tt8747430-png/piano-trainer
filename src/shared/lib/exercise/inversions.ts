import type { Performance } from '@/shared/lib/arrangement'
import {
  handFingers,
  MIDDLE_C,
  midi,
  pitchClassOf,
  spellChord,
  tonicSpelling,
  type ChordQuality,
  type SpelledNote,
} from '@/shared/lib/music'
import type { LineNote } from './performance'
import { exercisePerformance } from './performance'
import { HALF } from './time'

const HIGHEST = 84

const MOST_TONES = 4

export function inversionsExercise(choice: {
  readonly root: SpelledNote
  readonly quality: ChordQuality
}): Performance {
  const { root, quality } = choice
  const tones = spellChord(root, quality).slice(0, MOST_TONES)
  const count = tones.length
  const pc = pitchClassOf(root)
  const top = 12 + Math.max(...tones.map((tone) => tone.semitones))
  const rootKey = MIDDLE_C + pc + top > HIGHEST ? MIDDLE_C + pc - 12 : MIDDLE_C + pc
  const steps = [
    ...Array.from({ length: count + 1 }, (_, i) => i),
    ...Array.from({ length: count }, (_, i) => count - 1 - i),
  ]
  const notes: LineNote[] = steps.flatMap((inversion, i) => {
    const startTick = i * HALF
    const keys = Array.from({ length: count }, (_, k) => {
      const at = inversion + k
      const tone = tones[at % count] ?? tones[0]
      if (!tone) throw new RangeError('A chord has at least its root')
      return { tone, midi: midi(rootKey + tone.semitones + 12 * Math.floor(at / count)) }
    }).sort((a, b) => a.midi - b.midi)
    const hand = (side: 'rh' | 'lh', below: number): LineNote[] => {
      const fingers = handFingers(
        keys.map((key) => key.midi),
        side,
      )
      return keys.map(({ tone, midi: key }, k) => {
        const finger = fingers[k]
        return {
          midi: midi(key - below),
          spelled: tone.note,
          hand: side,
          startTick,
          durationTicks: HALF,
          ...(finger === undefined ? {} : { finger }),
        }
      })
    }
    return [...hand('lh', 12), ...hand('rh', 0)]
  })
  const minor = tones[1]?.degree === '♭3'
  return exercisePerformance({
    key: { tonic: tonicSpelling(pc, minor), minor },
    notes,
    harmony: [{ chord: { root, quality }, startTick: 0 }],
  })
}
