import { OCTAVE, pitchClass, type ChordRole, type PitchClass, type Tone } from '@piano/music'

export interface ChordStack {
  readonly third: number
  readonly fifth: number
  readonly seventh?: number
}

const STACKED: readonly ChordRole[] = ['root', '3rd', '5th', '7th']

export const aboveRoot = (tones: readonly Tone[], role: ChordRole): number | undefined => {
  const tone = tones.find((each) => each.role === role)
  return tone && tone.semitones % OCTAVE
}

const suspended = (tones: readonly Tone[]): Tone | undefined =>
  tones.some((tone) => tone.role === '3rd')
    ? undefined
    : (tones.find((tone) => tone.role === '11th') ?? tones.find((tone) => tone.role === '9th'))

function stackOnRoot(tones: readonly Tone[]): ChordStack {
  const seventh = aboveRoot(tones, '7th')
  const fifth = aboveRoot(tones, '5th') ?? seventh ?? OCTAVE
  const sus = suspended(tones)
  const third = aboveRoot(tones, '3rd') ?? (sus && sus.semitones % OCTAVE) ?? fifth
  return { third, fifth, ...(seventh === undefined ? {} : { seventh }) }
}

export function chordStack(tones: readonly Tone[], bass: PitchClass): ChordStack {
  if (tones[0]?.pitchClass === bass) return stackOnRoot(tones)
  const sus = suspended(tones)
  const above = tones
    .filter((tone) => STACKED.includes(tone.role) || tone === sus)
    .map((tone) => pitchClass(tone.pitchClass - bass))
    .filter((semitones) => semitones !== 0)
    .sort((a, b) => a - b)
  const [third = OCTAVE, fifth = OCTAVE, seventh] = above
  return { third, fifth, ...(seventh === undefined ? {} : { seventh }) }
}
