import { beatsToTicks, midi, note, type Letter } from '@piano/music'
import { notate, type TimedMusic } from '@piano/music/notation'
import { declaration, written } from '../../model/code-of'

const MELODY: readonly (readonly [number, Letter])[] = [
  [64, 'E'],
  [64, 'E'],
  [65, 'F'],
  [67, 'G'],
  [67, 'G'],
  [65, 'F'],
  [64, 'E'],
  [62, 'D'],
]

const MUSIC: TimedMusic = {
  key: { tonic: note('C'), minor: false },
  meter: '4/4',
  chords: [],
  bars: [0, 4].map((beat) => ({ startTick: beatsToTicks(beat), beats: 4 })),
  notes: MELODY.map(([key, letter], beat) => ({
    midi: midi(key),
    spelled: note(letter),
    hand: 'rh',
    startTick: beatsToTicks(beat),
    durationTicks: beatsToTicks(1),
  })),
}

const MUSIC_LINE = declaration(
  (print) => `const melody = ${print(MELODY)} as const
const music = {
  key: ${print(MUSIC.key)},
  meter: '4/4',
  chords: [],
  bars: [0, 4].map((beat) => ({ startTick: beatsToTicks(beat), beats: 4 })),
  notes: melody.map(([key, letter], beat) => ({
    midi: midi(key),
    spelled: note(letter),
    hand: 'rh' as const,
    startTick: beatsToTicks(beat),
    durationTicks: beatsToTicks(1),
  })),
}`,
  beatsToTicks,
  midi,
  note,
)

export const SCORE = written(
  notate(MUSIC),
  'score',
  declaration('const score = notate(music)', MUSIC_LINE, notate),
)
