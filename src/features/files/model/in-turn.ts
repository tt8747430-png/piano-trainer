export async function inTurn<T, R>(
  items: readonly T[],
  make: (item: T, at: number) => Promise<R>,
): Promise<R[]> {
  const made: R[] = []
  for (const [at, item] of items.entries()) made.push(await make(item, at))
  return made
}
