import { pitchClass, type Midi } from '@piano/music'
import { checkKeys, type Question } from './round-machine'

const OCTAVE = 12

interface Played {
  readonly together: readonly Midi[]
  readonly line: readonly Midi[]
}

export function wholeAnswer(
  question: Question,
  { together, line }: Played,
): readonly Midi[] | undefined {
  if (question.mode === 'build-chord') {
    const notes = (keys: readonly Midi[]) => new Set(keys.map((key) => pitchClass(key))).size
    return notes(together) >= new Set(question.tones.map((tone) => tone.pitchClass)).size
      ? together
      : undefined
  }
  if (question.mode !== 'build-scale') return undefined
  const [first] = line
  const last = line.at(-1)
  return first !== undefined && last !== undefined && Math.abs(last - first) === OCTAVE
    ? [...new Set(line)]
    : undefined
}

export function playsAnswer(question: Question, played: Played): boolean {
  switch (question.mode) {
    case 'build-chord':
    case 'build-scale': {
      const keys = wholeAnswer(question, played)
      return keys !== undefined && checkKeys(question, keys).correct
    }
    case 'build-interval':
      return (
        played.together.includes(question.high) &&
        played.together.every((key) => key === question.low || key === question.high)
      )
    case 'read-note':
      return played.together.length === 1 && played.together[0] === question.key
    default:
      return false
  }
}
