import moves from '../data/chord-moves.json'
import type { Key } from '../key'

const fail = (what: string): never => {
  throw new Error(`chord-moves.json: ${what}`)
}

/** A written scale degree (1–7) as the 0-based degree the code counts in. */
function degreeOf(written: string | number): number {
  const degree = Number(written)
  if (!Number.isInteger(degree) || degree < 1 || degree > 7) fail(`no degree ${written}`)
  return degree - 1
}

const byDegree = <Written, Value>(
  rows: Readonly<Record<string, Written>>,
  read: (written: Written) => Value,
): ReadonlyMap<number, Value> =>
  new Map(Object.entries(rows).map(([degree, value]) => [degreeOf(degree), read(value)]))

const degreesOf = (written: readonly number[]): readonly number[] => written.map(degreeOf)

const NEXT = {
  major: byDegree(moves.next.major, degreesOf),
  minor: byDegree(moves.next.minor, degreesOf),
}

const WEIGHTS = byDegree(moves.weights, (to: Readonly<Record<string, number>>) =>
  byDegree(to, (weight) => weight),
)

/** The degrees most likely to follow a chord on `degree` in the key, likeliest first; the tonic's when the degree is not the key's. */
export function likelyAfter(key: Key, degree: number): readonly number[] {
  const next = NEXT[key.minor ? 'minor' : 'major']
  return next.get(degree) ?? next.get(0) ?? []
}

/** How often harmony moves from one degree to another, for drawing a progression at random. */
export const moveWeight = (from: number, to: number): number =>
  WEIGHTS.get(from)?.get(to) ?? moves.otherwise

/** The key's degrees from the most used to the least. */
export const COMMONEST_DEGREES: readonly number[] = moves.commonest.map(degreeOf)
