export function chosenAmong<Key>(place: readonly Key[], chosen: ReadonlySet<Key>): Key[] {
  return place.filter((key) => chosen.has(key))
}

export function toggledAll<Key>(
  inSight: readonly Key[],
  chosen: ReadonlySet<Key>,
): ReadonlySet<Key> {
  const next = new Set(chosen)
  const all = inSight.every((key) => chosen.has(key))
  for (const key of inSight) {
    if (all) next.delete(key)
    else next.add(key)
  }
  return next
}
