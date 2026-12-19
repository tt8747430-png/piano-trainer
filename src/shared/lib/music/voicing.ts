import { INTERVALS, type IntervalName } from './interval'
import { MIDDLE_C } from './keyboard'
import { closeFrom, placeChord, type PlacedChord, type PlacedTone } from './place'
import { midi, pitchClass, type Midi } from './pitch'
import { toneAbove, type Tone } from './tone'

export const VOICINGS = [
  'close',
  'drop2',
  'drop3',
  'drop24',
  'shell',
  'rootlessA',
  'rootlessB',
  'locked',
  'soWhat',
  'quartal',
] as const
export type Voicing = (typeof VOICINGS)[number]

export type VoicingBar = 'fourNotes' | 'noThird' | 'noSeventh' | 'notDorian' | 'notQuartal'

const FROM_CLOSE: readonly Voicing[] = ['close', 'drop2', 'drop3', 'drop24', 'locked']
export const voicingTakesInversion = (voicing: Voicing): boolean => FROM_CLOSE.includes(voicing)

const OCTAVE = 12
const FOUR = 4
const DORIAN = new Set([0, 2, 3, 5, 7, 9, 10])
const MAJOR_THIRD = 4
const PERFECT_FIFTH = 7
const FOURTH_STEP = 5
const SO_WHAT: readonly IntervalName[] = ['M9', 'P5', 'r', 'P11', 'M13']
const QUARTAL_MAJOR: readonly IntervalName[] = ['M3', 'M13', 'M9']
const QUARTAL_MINOR: readonly IntervalName[] = ['P11', 'm7', 'm3']
const LEFT_LOWEST = 50
const RIGHT_LOWEST = MIDDLE_C
const ROOT_LOWEST = MIDDLE_C - OCTAVE

const third = (tones: readonly Tone[]) => tones.find((tone) => tone.role === '3rd')
const seventh = (tones: readonly Tone[]) => tones.find((tone) => tone.role === '7th')

export function voicingBar(tones: readonly Tone[], voicing: Voicing): VoicingBar | undefined {
  switch (voicing) {
    case 'close':
      return undefined
    case 'drop2':
    case 'drop3':
    case 'drop24':
    case 'locked':
      return tones.length === FOUR ? undefined : 'fourNotes'
    case 'shell':
    case 'rootlessA':
    case 'rootlessB':
      if (!third(tones)) return 'noThird'
      return seventh(tones) ? undefined : 'noSeventh'
    case 'quartal': {
      const three = third(tones)
      if (!three) return 'noThird'
      const minor = three.semitones !== MAJOR_THIRD
      const seven = seventh(tones)
      const fifth = tones.find((tone) => tone.role === '5th')
      const clashes =
        (fifth !== undefined && fifth.semitones !== PERFECT_FIFTH) ||
        (minor && seven !== undefined && seven.semitones !== INTERVALS.m7.semitones)
      return clashes ? 'notQuartal' : undefined
    }
    case 'soWhat': {
      const above = tones.map((tone) => pitchClass(tone.semitones))
      const dorian =
        above.every((each) => DORIAN.has(each)) &&
        !tones.some((tone) => tone.role === '3rd' && tone.semitones === MAJOR_THIRD) &&
        above.some((each) => each === PERFECT_FIFTH)
      return dorian ? undefined : 'notDorian'
    }
  }
}

const keyFrom = (lowest: number, pc: number): Midi => midi(lowest + pitchClass(pc - lowest))

const closeAbove = (tones: readonly Tone[], start: Tone, lowest: number): PlacedTone[] =>
  closeFrom(tones, start, keyFrom(lowest, start.pitchClass))

function closeFour(tones: readonly Tone[], inversion: number): PlacedTone[] {
  const bass = tones[inversion]
  if (!bass) throw new RangeError(`A chord of ${tones.length} notes has no inversion ${inversion}`)
  return closeAbove(tones, bass, RIGHT_LOWEST)
}

function dropped(close: readonly PlacedTone[], fromTop: readonly number[]): PlacedChord {
  const at = new Set(fromTop.map((voice) => close.length - voice))
  if (close.length !== FOUR)
    throw new RangeError('A drop voicing needs a close chord of four notes')
  return {
    lh: close
      .filter((_, i) => at.has(i))
      .map((voice) => ({ ...voice, midi: midi(voice.midi - OCTAVE) }))
      .sort((a, b) => a.midi - b.midi),
    rh: close.filter((_, i) => !at.has(i)),
  }
}

function rootless(tones: readonly Tone[], type: 'A' | 'B'): PlacedTone[] {
  const [root] = tones
  const three = third(tones)
  const seven = seventh(tones)
  if (!root || !three || !seven) throw new RangeError('A rootless voicing needs a 3rd and a 7th')
  const above = (name: IntervalName) => toneAbove(root.note, INTERVALS[name])
  const ninths = tones.filter((tone) => tone.role === '9th')
  const ninth = ninths.find((tone) => tone.degree.startsWith('♭')) ?? ninths[0] ?? above('M9')
  const fifths = tones.filter((tone) => tone.role === '5th')
  const dominant = three.semitones === MAJOR_THIRD && seven.semitones === INTERVALS.m7.semitones
  const thirteenth = tones.find((tone) => tone.role === '13th')
  const altered =
    fifths.find((tone) => tone.degree.startsWith('#')) ??
    fifths.find((tone) => tone.semitones !== PERFECT_FIFTH)
  const fifth =
    altered ??
    thirteenth ??
    (dominant && ninth.semitones === INTERVALS.M9.semitones ? above('M13') : fifths[0]) ??
    above('P5')
  const fromThird = (type === 'A') !== dominant
  return closeAbove([three, fifth, seven, ninth], fromThird ? three : seven, LEFT_LOWEST)
}

function soWhat(tones: readonly Tone[]): PlacedChord {
  const [root] = tones
  if (!root) throw new RangeError('A chord has at least its root')
  const stack = SO_WHAT.map((name) => toneAbove(root.note, INTERVALS[name]))
  const start = stack[0]
  if (!start) throw new RangeError('So What starts from the 9th')
  const lowest = keyFrom(LEFT_LOWEST, start.pitchClass)
  const steps = [0, 5, 10, 15, 19]
  const keys = stack.map((tone, i) => ({ tone, midi: midi(lowest + (steps[i] ?? 0)) }))
  return { lh: keys.slice(0, 2), rh: keys.slice(2) }
}

function quartal(tones: readonly Tone[]): PlacedChord {
  const [root] = tones
  const three = third(tones)
  if (!root || !three) throw new RangeError('A quartal voicing needs a 3rd')
  const names = three.semitones === MAJOR_THIRD ? QUARTAL_MAJOR : QUARTAL_MINOR
  const stack = names.map((name) => toneAbove(root.note, INTERVALS[name]))
  const [start] = stack
  if (!start) throw new RangeError('A quartal voicing stacks three notes')
  const lowest = keyFrom(RIGHT_LOWEST, start.pitchClass)
  const rh = stack.map((tone, i) => ({ tone, midi: midi(lowest + FOURTH_STEP * i) }))
  return { lh: [{ tone: root, midi: keyFrom(ROOT_LOWEST, root.pitchClass) }], rh }
}

export function voiceChord(
  tones: readonly Tone[],
  voicing: Voicing,
  inversion: number,
): PlacedChord {
  const bar = voicingBar(tones, voicing)
  if (bar) throw new RangeError(`${voicing} cannot voice this chord: ${bar}`)
  switch (voicing) {
    case 'close':
      return placeChord(tones, { inversion, bothHands: false })
    case 'drop2':
      return dropped(closeFour(tones, inversion), [2])
    case 'drop3':
      return dropped(closeFour(tones, inversion), [3])
    case 'drop24':
      return dropped(closeFour(tones, inversion), [2, 4])
    case 'quartal':
      return quartal(tones)
    case 'locked': {
      const close = closeFour(tones, inversion)
      const top = close.at(-1)
      if (!top) throw new RangeError('Locked hands need a close chord')
      return { lh: [{ ...top, midi: midi(top.midi - OCTAVE) }], rh: close }
    }
    case 'shell': {
      const [root] = tones
      const three = third(tones)
      const seven = seventh(tones)
      if (!root || !three || !seven) throw new RangeError('A shell needs a 3rd and a 7th')
      return { lh: closeAbove([root, three, seven], root, MIDDLE_C - OCTAVE), rh: [] }
    }
    case 'rootlessA':
      return { lh: rootless(tones, 'A'), rh: [] }
    case 'rootlessB':
      return { lh: rootless(tones, 'B'), rh: [] }
    case 'soWhat':
      return soWhat(tones)
  }
}
