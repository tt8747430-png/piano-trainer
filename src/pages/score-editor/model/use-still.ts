import { useEffect, useState } from 'react'
import { keptSoon } from './kept-soon'

export function useStill<Value extends object>(value: Value): Value {
  const [still, setStill] = useState(value)
  const [soon] = useState(() => keptSoon<Value>(setStill))
  useEffect(() => {
    soon.later(value)
  }, [soon, value])
  useEffect(() => soon.drop, [soon])
  return still
}
