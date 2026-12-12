import { useState } from 'react'

export function sameFields(a: object, b: object): boolean {
  const keys = Object.keys(a)
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.is(Reflect.get(a, key), Reflect.get(b, key)))
  )
}

export function useShallowStable<T extends object>(value: T): T {
  const [kept, setKept] = useState(value)
  if (kept === value || sameFields(kept, value)) return kept
  setKept(value)
  return value
}
