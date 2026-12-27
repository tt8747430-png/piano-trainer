import { useRouter } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

export function createVisitState<T>() {
  const visits = new Map<string, T>()
  return function useVisitState(name: string, initial: T): readonly [T, (next: T) => void] {
    const { history } = useRouter()
    const place = () => `${history.location.state.__TSR_key ?? ''} ${name}`
    const [value, setValue] = useState(() => visits.get(place()) ?? initial)
    useEffect(() => {
      const keep = () => void visits.set(`${history.location.state.__TSR_key ?? ''} ${name}`, value)
      keep()
      return history.subscribe(({ action }) => {
        if (action.type === 'REPLACE') keep()
      })
    }, [history, name, value])
    return [value, setValue]
  }
}
