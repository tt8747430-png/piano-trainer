import { keySignature, type Key } from '@piano/music'

export interface StatedKey {
  readonly part: number
  readonly key: Key
  readonly modeless: boolean
  readonly transposed: boolean
}

export const signs = ({ key }: Pick<StatedKey, 'key'>): number | 'open' =>
  key.open ? 'open' : ((keySignature(key) % 12) + 12) % 12

function agreed(stated: readonly StatedKey[], leader: number): StatedKey | undefined {
  const leaderFirst = stated.toSorted(
    (a, b) => Number(b.part === leader) - Number(a.part === leader) || a.part - b.part,
  )
  const alike = (one: StatedKey) => leaderFirst.filter((each) => signs(each) === signs(one))
  const most = Math.max(0, ...leaderFirst.map((each) => alike(each).length))
  const winner = leaderFirst.find((each) => alike(each).length === most)
  return winner && (alike(winner).find(({ transposed }) => !transposed) ?? winner)
}

export function agreedKeys(
  stated: ReadonlyMap<number, ReadonlyMap<number, StatedKey>>,
  leader: number,
): ReadonlyMap<number, StatedKey> {
  const keys = new Map<number, StatedKey>()
  const opening = [...(stated.get(0)?.values() ?? [])]
  const first = agreed(opening, leader)
  if (first) keys.set(0, first)
  const apart = new Set(
    opening.flatMap((each) => (first && signs(each) !== signs(first) ? [each.part] : [])),
  )
  let inForce = first
  for (const [bar, inBar] of [...stated].sort(([a], [b]) => a - b)) {
    if (bar === 0) continue
    const following = [...inBar.values()].filter(({ part }) => !apart.has(part))
    const key = agreed(following, leader)
    if (!key) continue
    if (inBar.has(leader) || !inForce || signs(key) !== signs(inForce)) keys.set(bar, key)
    inForce = key
  }
  return keys
}
