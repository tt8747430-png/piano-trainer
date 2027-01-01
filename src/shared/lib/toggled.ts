export const toggled = <T>(list: readonly T[], item: T, on = !list.includes(item)): T[] =>
  on ? [...list.filter((each) => each !== item), item] : list.filter((each) => each !== item)

export const flipped = <T>(set: ReadonlySet<T>, item: T): Set<T> => {
  const next = new Set(set)
  if (!next.delete(item)) next.add(item)
  return next
}
