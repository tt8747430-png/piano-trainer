import { useState } from 'react'

export function useHeldWhile<T>(held: boolean, value: T): T {
  const [kept, setKept] = useState(value)
  if (!held && kept !== value) setKept(value)
  return held ? kept : value
}
