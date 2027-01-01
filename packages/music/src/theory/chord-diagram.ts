import { spellChord, type Chord } from './chord'
import { DIAGRAM_KEYS } from './keyboard'
import { pitchClassOf } from './note'
import { keyFrom, type Midi, type PitchClass, pitchClass } from './pitch'

interface DiagramKeys {
  readonly keys: readonly Midi[]
  readonly bass: Midi | null
}

const LOWEST = DIAGRAM_KEYS.from

function stacked(from: number, tones: readonly PitchClass[]): Midi[] {
  const keys: Midi[] = []
  let least = from
  for (const tone of tones) {
    const key = keyFrom(least, tone)
    keys.push(key)
    least = key + 1
  }
  return keys
}

const turnedTo = (bass: PitchClass, tones: readonly PitchClass[]): PitchClass[] =>
  tones.toSorted((a, b) => pitchClass(a - bass) - pitchClass(b - bass))

export function diagramKeys({ root, quality, bass, bassQuality }: Chord): DiagramKeys {
  const tones = spellChord(root, quality).map((tone) => tone.pitchClass)
  if (!bass) return { keys: stacked(LOWEST, tones), bass: null }
  const lowest = pitchClassOf(bass)
  if (bassQuality === undefined && tones.includes(lowest))
    return { keys: stacked(LOWEST, turnedTo(lowest, tones)), bass: null }
  const under =
    bassQuality === undefined
      ? [lowest]
      : spellChord(bass, bassQuality).map((tone) => tone.pitchClass)
  const low = stacked(LOWEST, under)
  return {
    keys: [...low, ...stacked((low.at(-1) ?? LOWEST) + 1, tones)],
    bass: keyFrom(LOWEST, lowest),
  }
}
