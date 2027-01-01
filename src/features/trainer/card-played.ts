import { pitchClass, type Midi, type PitchClass } from '@piano/music'
import type { CardQuestion } from './round-machine'

interface AskedChord {
  readonly notes: ReadonlySet<PitchClass>
  readonly bass: PitchClass | null
}

function endsWith(keys: readonly Midi[], chords: readonly AskedChord[]): boolean {
  const last = chords.at(-1)
  if (!last) return true
  const heard = new Set<PitchClass>()
  let lowest: Midi | null = null
  for (let from = keys.length - 1; from >= 0; from--) {
    const key = keys[from]
    if (key === undefined || !last.notes.has(pitchClass(key))) return false
    heard.add(pitchClass(key))
    lowest = lowest === null || key < lowest ? key : lowest
    const onBass = last.bass === null || pitchClass(lowest) === last.bass
    if (
      heard.size === last.notes.size &&
      onBass &&
      endsWith(keys.slice(0, from), chords.slice(0, -1))
    )
      return true
  }
  return false
}

export function cardPlayed(question: CardQuestion, keys: readonly Midi[]): boolean {
  if (question.show !== 'name') return false
  switch (question.mode) {
    case 'chord-card': {
      const bass = question.inversion === null ? undefined : question.tones[question.inversion]
      const notes = new Set(question.tones.map((tone) => tone.pitchClass))
      return endsWith(keys, [{ notes, bass: bass?.pitchClass ?? null }])
    }
    case 'interval-card': {
      const [a, b] = keys.slice(-2)
      if (a === undefined || b === undefined) return false
      return (
        Math.abs(a - b) === question.high - question.low &&
        pitchClass(a < b ? a : b) === pitchClass(question.low)
      )
    }
    case 'cadence-card':
      return endsWith(
        keys,
        question.voicing.chords.map((chord) => ({
          notes: new Set(chord.keys.map((key) => pitchClass(key.midi))),
          bass: null,
        })),
      )
  }
}
