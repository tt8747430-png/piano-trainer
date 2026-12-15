import type { Performance } from '@/shared/lib/arrangement'
import {
  MIDDLE_C,
  midi,
  note,
  pitchClass,
  pitchClassOf,
  scaleChordAt,
  runFingering,
  spellScale,
  walkKeys,
  type Finger,
  type Hand,
  type Midi,
  type SpelledNote,
} from '@/shared/lib/music'
import {
  fingered,
  inBeats,
  inEighths,
  handBelow,
  scaleDegrees,
  shell,
  upAndBack,
  type Played,
} from './line'
import { exercisePerformance, type Harmony, type LineNote } from './performance'
import { BAR, HALF } from './time'

const MAJOR = 'major'
const tonicAt = (root: SpelledNote, octave: number): Midi =>
  midi(MIDDLE_C + 12 * (octave - 4) + pitchClassOf(root))
const sevenths = (root: SpelledNote, degrees: readonly number[]) =>
  degrees.map((degree) => scaleChordAt(root, MAJOR, degree % 7, 4))
const barEach = (chords: readonly Harmony['chord'][]): Harmony[] =>
  chords.map((chord, i) => ({ chord, startTick: i * BAR }))

export function twoFiveOneScale(choice: { readonly root: SpelledNote }): Performance {
  const { root } = choice
  const place = scaleDegrees(root, MAJOR, tonicAt(root, 4))
  const up = [0, 1, 2, 3, 4, 5, 6, 7].map(place)
  const down = [8, 7, 6, 5, 4, 3, 2, 1].map(place)
  const chords = sevenths(root, [1, 4, 0])
  return exercisePerformance({
    key: { tonic: root, minor: false },
    notes: [
      ...inEighths({ rh: [...up, ...down] }),
      ...inEighths({ rh: [place(0)] }, 2 * BAR),
      ...inBeats({ lh: chords.map(shell) }, BAR),
    ],
    harmony: barEach(chords),
  })
}

export function innerVoice(choice: { readonly root: SpelledNote }): Performance {
  const { root } = choice
  const right = scaleDegrees(root, MAJOR, tonicAt(root, 4))
  const left = scaleDegrees(root, MAJOR, tonicAt(root, 3))
  const degrees = [0, 1, 2, 3, 4, 5, 6, 7]
  const finger = (key: Played, f: Finger): Played => ({ ...key, finger: f })
  const notes: LineNote[] = degrees.flatMap((degree, i) => [
    ...inBeats({ rh: [[finger(right(degree + 2), 5)]], lh: [[left(degree)]] }, BAR, i * BAR),
    ...inBeats(
      { rh: [[finger(right(degree - 1), 2)], [finger(right(degree - 2), 1)]] },
      HALF,
      i * BAR,
    ),
  ])
  return exercisePerformance({
    key: { tonic: root, minor: false },
    notes,
    harmony: barEach(sevenths(root, degrees)),
  })
}

export function modes(choice: { readonly root: SpelledNote }): Performance {
  const { root } = choice
  const runs = [0, 1, 2, 3, 4, 5, 6].map((start) => {
    const hand = (side: Hand): Played[] => {
      const place = scaleDegrees(root, MAJOR, tonicAt(root, side === 'rh' ? 4 : 2))
      const keys = Array.from({ length: 8 }, (_, i) => place(start + i))
      const fingers = runFingering(
        root,
        MAJOR,
        start,
        keys.map((key) => key.midi),
        side,
        'scale',
      )
      return upAndBack(fingered(keys, fingers))
    }
    return inEighths({ rh: hand('rh'), lh: hand('lh') }, start * 2 * BAR)
  })
  return exercisePerformance({
    key: { tonic: root, minor: false },
    notes: runs.flat(),
    harmony: [0, 1, 2, 3, 4, 5, 6].map((degree) => ({
      chord: scaleChordAt(root, MAJOR, degree, 3),
      startTick: degree * 2 * BAR,
    })),
  })
}

function scaleOf(tonic: SpelledNote) {
  const spelled = new Map(spellScale(tonic, MAJOR).map((tone) => [tone.pitchClass, tone.note]))
  return (key: number): SpelledNote | undefined => spelled.get(pitchClass(key))
}

function step(spell: (key: number) => SpelledNote | undefined, from: number, by: 1 | -1): Played {
  let key = from + by
  while (!spell(key)) key += by
  const spelled = spell(key)
  if (!spelled) throw new RangeError('A major scale has a note in every octave')
  return { midi: midi(key), spelled }
}

export function rapidSwitch(choice: { readonly root: SpelledNote }): Performance {
  const { root } = choice
  const keys = walkKeys({ tonic: root, minor: false }, 'fifths').slice(0, 12)
  let at: number = tonicAt(root, 4) - 1
  const bars = keys.map((key, i) => {
    const spell = scaleOf(key.tonic)
    const by = i % 2 === 0 ? 1 : -1
    return Array.from({ length: 8 }, () => {
      const played = step(spell, at, by)
      at = played.midi
      return played
    })
  })
  const closing: Played = { midi: nearestTonic(at, root), spelled: root }
  const line = bars.flat()
  return exercisePerformance({
    key: { tonic: note('C'), minor: false },
    notes: [
      ...inEighths({ rh: line, lh: handBelow(line) }),
      ...inEighths({ rh: [closing], lh: handBelow([closing]) }, 12 * BAR),
    ],
    harmony: [
      ...keys.map((key, i) => ({
        chord: { root: key.tonic, quality: 'maj' as const },
        startTick: i * BAR,
      })),
      { chord: { root, quality: 'maj' }, startTick: 12 * BAR },
    ],
  })
}

function nearestTonic(to: number, tonic: SpelledNote): Midi {
  const below = to - pitchClass(to - pitchClassOf(tonic))
  return midi(to - below <= below + 12 - to ? below : below + 12)
}
