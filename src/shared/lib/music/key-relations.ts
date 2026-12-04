import { keySignature, signatureKey, writtenKey, type Key } from './key'

const CIRCLE = 12
const MOST = 7

export const parallelKey = (key: Key): Key => writtenKey({ tonic: key.tonic, minor: !key.minor })

export function enharmonicKey(key: Key): Key | undefined {
  const count = keySignature(key)
  const other = count > 0 ? count - CIRCLE : count + CIRCLE
  return Math.abs(other) <= MOST ? signatureKey(other, key.minor) : undefined
}

const onCircle = (count: number): number =>
  count > MOST ? count - CIRCLE : count < -MOST ? count + CIRCLE : count

export function neighbourKeys(key: Key): readonly [Key, Key] {
  const count = keySignature(key)
  return [
    signatureKey(onCircle(count - 1), key.minor),
    signatureKey(onCircle(count + 1), key.minor),
  ]
}

export const DEGREE_NAMES = [
  'tonic',
  'supertonic',
  'mediant',
  'subdominant',
  'dominant',
  'submediant',
  'leadingTone',
  'subtonic',
] as const
export type DegreeName = (typeof DEGREE_NAMES)[number]

export const degreeNames = (minor: boolean): readonly DegreeName[] => [
  ...DEGREE_NAMES.slice(0, 6),
  minor ? 'subtonic' : 'leadingTone',
]
