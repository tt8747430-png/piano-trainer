import { MIDDLE_C, midi, PIANO, type Midi } from '@/shared/lib/music'

interface TypingKey {
  readonly semitones: number
  readonly letter: string
}

const TYPING_KEYS: ReadonlyMap<string, TypingKey> = new Map([
  ['KeyA', { semitones: 0, letter: 'A' }],
  ['KeyW', { semitones: 1, letter: 'W' }],
  ['KeyS', { semitones: 2, letter: 'S' }],
  ['KeyE', { semitones: 3, letter: 'E' }],
  ['KeyD', { semitones: 4, letter: 'D' }],
  ['KeyF', { semitones: 5, letter: 'F' }],
  ['KeyT', { semitones: 6, letter: 'T' }],
  ['KeyG', { semitones: 7, letter: 'G' }],
  ['KeyY', { semitones: 8, letter: 'Y' }],
  ['KeyH', { semitones: 9, letter: 'H' }],
  ['KeyU', { semitones: 10, letter: 'U' }],
  ['KeyJ', { semitones: 11, letter: 'J' }],
  ['KeyK', { semitones: 12, letter: 'K' }],
  ['KeyO', { semitones: 13, letter: 'O' }],
  ['KeyL', { semitones: 14, letter: 'L' }],
  ['KeyP', { semitones: 15, letter: 'P' }],
  ['Semicolon', { semitones: 16, letter: ';' }],
  ['Quote', { semitones: 17, letter: "'" }],
])
export const OCTAVE_DOWN = 'KeyZ'
export const OCTAVE_UP = 'KeyX'
export const TYPING_START = MIDDLE_C
const LOWEST_C = midi(24)
const HIGHEST_C = PIANO.to

export function moveTypingOctave(typingC: Midi, by: -1 | 1): Midi {
  const next = typingC + 12 * by
  return next < LOWEST_C || next > HIGHEST_C ? typingC : midi(next)
}

export function typedKey(code: string, typingC: Midi): Midi | null {
  const typing = TYPING_KEYS.get(code)
  if (!typing) return null
  const key = typingC + typing.semitones
  return key <= PIANO.to ? midi(key) : null
}

export function typingLetters(typingC: Midi): Map<Midi, string> {
  const letters = new Map<Midi, string>()
  for (const [code, { letter }] of TYPING_KEYS) {
    const key = typedKey(code, typingC)
    if (key !== null) letters.set(key, letter)
  }
  return letters
}
