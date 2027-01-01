import { pitchClass, type Midi } from '@piano/music'
import { checkKeys, type Question } from './round-machine'

export function isWholeChord(question: Question, keys: readonly Midi[]): boolean {
  if (question.mode !== 'build-chord') return false
  const played = new Set(keys.map((key) => pitchClass(key)))
  return played.size >= new Set(question.tones.map((tone) => tone.pitchClass)).size
}

export function playsAnswer(question: Question, keys: readonly Midi[]): boolean {
  switch (question.mode) {
    case 'build-chord':
      return checkKeys(question, keys).correct
    case 'build-interval':
      return keys.includes(question.high) && keys.every((key) => isEnd(question, key))
    case 'read-note':
      return keys.length === 1 && keys[0] === question.key
    default:
      return false
  }
}

const isEnd = ({ low, high }: { readonly low: Midi; readonly high: Midi }, key: Midi) =>
  key === low || key === high
