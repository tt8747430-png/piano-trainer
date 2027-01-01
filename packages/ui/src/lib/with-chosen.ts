export const withChosen = <T>(set: ReadonlySet<T>, items: readonly T[], on: boolean): Set<T> => {
  const next = new Set(set)
  for (const item of items) {
    if (on) next.add(item)
    else next.delete(item)
  }
  return next
}
