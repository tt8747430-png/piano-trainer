export function oncePer<Key extends object, Result>(
  read: (key: Key) => Result,
): (key: Key) => Result {
  const kept = new WeakMap<Key, { readonly result: Result }>()
  return (key) => {
    const known = kept.get(key)
    if (known) return known.result
    const result = read(key)
    kept.set(key, { result })
    return result
  }
}
