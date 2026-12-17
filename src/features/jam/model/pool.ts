import { isOneOf } from '@/shared/lib'
import {
  keyScale,
  scaleChordAt,
  spellScale,
  type ChordQuality,
  type Key,
  type SpelledNote,
} from '@/shared/lib/music'

export const JAM_FAMILIES = ['triads', 'sevenths', 'ninths', 'sus'] as const
export type JamFamily = (typeof JAM_FAMILIES)[number]
export const isJamFamily = isOneOf(JAM_FAMILIES)

export interface JamChord {
  readonly degree: number
  readonly root: SpelledNote
  readonly quality: ChordQuality
}

const NINTHS: readonly ChordQuality[] = ['maj9', 'm9', 'n9']
const DEGREES = [0, 1, 2, 3, 4, 5, 6] as const
const SECOND = 2
const FOURTH = 5
const FIFTH = 7

function suspended(key: Key, degree: number): ChordQuality[] {
  const scale = spellScale(key.tonic, keyScale(key))
  const above = (steps: number) => {
    const from = scale[degree]?.semitones ?? 0
    const to = (scale[(degree + steps) % 7]?.semitones ?? 0) + (degree + steps >= 7 ? 12 : 0)
    return to - from
  }
  if (above(4) !== FIFTH) return []
  return [
    ...(above(1) === SECOND ? (['sus2'] as const) : []),
    ...(above(3) === FOURTH ? (['sus4'] as const) : []),
  ]
}

function familyChords(key: Key, family: JamFamily, degree: number): JamChord[] {
  const kind = keyScale(key)
  const at = (notes: 3 | 4 | 5) => scaleChordAt(key.tonic, kind, degree, notes)
  switch (family) {
    case 'triads':
      return [{ degree, ...at(3) }]
    case 'sevenths':
      return [{ degree, ...at(4) }]
    case 'ninths': {
      const ninth = at(5)
      return NINTHS.includes(ninth.quality) ? [{ degree, ...ninth }] : []
    }
    case 'sus':
      return suspended(key, degree).map((quality) => ({ degree, root: at(3).root, quality }))
  }
}

export function jamPool(key: Key, families: readonly JamFamily[]): JamChord[] {
  return JAM_FAMILIES.filter((family) => families.includes(family)).flatMap((family) =>
    DEGREES.flatMap((degree) => familyChords(key, family, degree)),
  )
}

export function drawJamChord(
  pool: readonly JamChord[],
  previous: number | null,
  random: () => number,
): JamChord | null {
  const fresh = pool.filter((chord) => chord.degree !== previous)
  const from = fresh.length > 0 ? fresh : pool
  return from[Math.min(from.length - 1, Math.floor(random() * from.length))] ?? null
}

export function jamPrompts(
  pool: readonly JamChord[],
  count: number,
  random: () => number,
): JamChord[] {
  const prompts: JamChord[] = []
  for (let bar = 0; bar < count; bar += 1) {
    const drawn = drawJamChord(pool, prompts.at(-1)?.degree ?? null, random)
    if (drawn) prompts.push(drawn)
  }
  return prompts
}
