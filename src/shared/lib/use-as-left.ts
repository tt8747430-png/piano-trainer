import { useRouter } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

export function createAsLeft<T>() {
  const left = new Map<string, T>()
  return function useAsLeft(value: T): T {
    const { history } = useRouter()
    const [shown] = useState(() => left.get(history.location.state.__TSR_key ?? '') ?? value)
    useEffect(() => {
      const keep = () => void left.set(history.location.state.__TSR_key ?? '', shown)
      keep()
      return history.subscribe(({ action }) => {
        if (action.type === 'REPLACE') keep()
      })
    }, [history, shown])
    return shown
  }
}
