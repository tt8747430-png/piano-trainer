import type { Performance } from '@piano/music/arrangement'
import {
  handFingers,
  MIDDLE_C,
  midi,
  pitchClassOf,
  spellChord,
  writtenKey,
  type ChordQuality,
  type Hand,
  type SpelledNote,
} from '@piano/music'
import { fingered, inBeats, LEFT_HAND_BELOW, type Played } from './line'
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
  const chords = steps.map((inversion) => {
    const keys = Array.from({ length: count }, (_, k) => {
      const at = inversion + k
      const tone = tones[at % count] ?? tones[0]
      if (!tone) throw new RangeError('A chord has at least its root')
      return { tone, midi: midi(rootKey + tone.semitones + 12 * Math.floor(at / count)) }
    }).sort((a, b) => a.midi - b.midi)
    const hand = (side: Hand, below: number): Played[] =>
      fingered(
        keys.map((key) => ({ midi: midi(key.midi - below), spelled: key.tone.note })),
        handFingers(
          keys.map((key) => key.midi),
          side,
        ),
      )
    return { lh: hand('lh', LEFT_HAND_BELOW), rh: hand('rh', 0) }
  })
  const minor = tones[1]?.degree === '♭3'
  return exercisePerformance({
    key: writtenKey({ tonic: root, minor }),
    notes: inBeats({ rh: chords.map(({ rh }) => rh), lh: chords.map(({ lh }) => lh) }, HALF),
    harmony: [{ chord: { root, quality }, startTick: 0 }],
  })
}
