import { useState } from 'react'

export function useSameWhileEqual<T>(value: T): T {
  const key = JSON.stringify(value)
  const [held, setHeld] = useState({ key, value })
  if (held.key === key) return held.value
  setHeld({ key, value })
  return value
}
