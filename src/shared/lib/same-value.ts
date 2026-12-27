const fieldsOf = (value: object) => Object.entries(value).filter(([, field]) => field !== undefined)

export function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const mine = fieldsOf(a)
  const theirs = new Map(fieldsOf(b))
  return (
    mine.length === theirs.size &&
    mine.every(([key, value]) => theirs.has(key) && sameValue(value, theirs.get(key)))
  )
}
