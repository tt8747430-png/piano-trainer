import { keySignature, signatureKey, type Key } from './key'

const CIRCLE = 12
const MOST = 7

const onCircle = (count: number): number =>
  count > MOST ? count - CIRCLE : count < -MOST ? count + CIRCLE : count

export function neighbourKeys(key: Key): readonly [Key, Key] {
  const count = keySignature(key)
  return [
    signatureKey(onCircle(count - 1), key.minor),
    signatureKey(onCircle(count + 1), key.minor),
  ]
}
