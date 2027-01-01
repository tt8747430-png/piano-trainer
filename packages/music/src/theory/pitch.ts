export type PitchClass = number & { readonly __brand: 'PitchClass' }

export type Midi = number & { readonly __brand: 'Midi' }

const isPitchClass = (n: number): n is PitchClass => Number.isInteger(n) && n >= 0 && n < 12

const isMidi = (n: number): n is Midi => Number.isInteger(n) && n >= 0 && n <= 127

export function pitchClass(n: number): PitchClass {
  const pc = ((n % 12) + 12) % 12
  if (!isPitchClass(pc)) throw new RangeError(`Only a whole number has a pitch class, not ${n}`)
  return pc
}

export const PITCH_CLASSES: readonly PitchClass[] = Array.from({ length: 12 }, (_, n) =>
  pitchClass(n),
)

export function midi(n: number): Midi {
  if (!isMidi(n)) throw new RangeError(`A MIDI note is a whole number 0–127, not ${n}`)
  return n
}

export const keyFrom = (least: number, pc: PitchClass): Midi => midi(least + pitchClass(pc - least))
