export const toggled = <T>(list: readonly T[], item: T, on = !list.includes(item)): T[] =>
  on ? [...list.filter((each) => each !== item), item] : list.filter((each) => each !== item)

export const flipped = <T>(set: ReadonlySet<T>, item: T): Set<T> => {
  const next = new Set(set)
  if (!next.delete(item)) next.add(item)
  return next
}

export const withChosen = <T>(set: ReadonlySet<T>, items: readonly T[], on: boolean): Set<T> => {
  const next = new Set(set)
  for (const item of items) {
    if (on) next.add(item)
    else next.delete(item)
  }
  return next
}
