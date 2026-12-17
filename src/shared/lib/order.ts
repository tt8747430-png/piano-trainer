export function mergeVisibleOrder<T>(all: readonly T[], visibleOrder: readonly T[]): T[] {
  const held = new Set(all)
  const moved = visibleOrder.filter((id) => held.has(id))
  const moving = new Set(moved)
  let next = 0
  return all.map((id) => (moving.has(id) ? (moved[next++] ?? id) : id))
}

export function reconcileHeldOrder<T>(
  held: readonly T[],
  ids: readonly T[],
): { order: T[]; settled: boolean } {
  const present = new Set(ids)
  const holding = new Set(held)
  const order = [...held.filter((id) => present.has(id)), ...ids.filter((id) => !holding.has(id))]
  const settled = ids.length === order.length && ids.every((id, i) => id === order[i])
  return { order, settled }
}

export function inListedOrder<T extends { readonly id: string }>(
  items: readonly T[],
  listed: readonly string[],
): T[] {
  const place = new Map(listed.map((id, at) => [id, at]))
  return items
    .map((item, at) => ({ item, rank: place.get(item.id) ?? listed.length + at }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item)
}

export const inContentOrder = <T extends { readonly order: number }>(items: readonly T[]): T[] =>
  [...items].sort((a, b) => a.order - b.order)
