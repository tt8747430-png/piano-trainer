import {
  keyScale,
  spellScale,
  type Accidental,
  type Key,
  type Letter,
  type SpelledNote,
} from '@/shared/lib/music'

export function keyAccidentals(key: Key): ReadonlyMap<Letter, Accidental> {
  return new Map(
    spellScale(key.tonic, keyScale(key)).map((tone) => [tone.note.letter, tone.note.accidental]),
  )
}

export function printedAccidentals(
  notes: readonly {
    spelled: SpelledNote
    octave: number
    continued: boolean
    courtesy?: true
  }[],
  key: Key,
): (Accidental | null)[] {
  const signature = keyAccidentals(key)
  const inBar = new Map<string, Accidental>()
  return notes.map(({ spelled, octave, continued, courtesy }) => {
    if (continued) return null
    const place = `${spelled.letter}${octave}`
    const current = inBar.get(place) ?? signature.get(spelled.letter) ?? 0
    if (spelled.accidental === current && !courtesy) return null
    inBar.set(place, spelled.accidental)
    return spelled.accidental
  })
}
