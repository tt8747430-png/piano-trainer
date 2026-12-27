import { useRouter, type RouterHistory } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

const placeIn = (history: RouterHistory, name: string) =>
  `${history.location.state.__TSR_key ?? ''} ${name}`

export function createVisitState<T>() {
  const visits = new Map<string, { readonly value: T }>()
  return function useVisitState(name: string, initial: T): readonly [T, (next: T) => void] {
    const { history } = useRouter()
    const [value, setValue] = useState(
      () => (visits.get(placeIn(history, name)) ?? { value: initial }).value,
    )
    useEffect(() => {
      const keep = () => void visits.set(placeIn(history, name), { value })
      keep()
      return history.subscribe(({ action }) => {
        if (action.type === 'REPLACE') keep()
      })
    }, [history, name, value])
    return [value, setValue]
  }
}
