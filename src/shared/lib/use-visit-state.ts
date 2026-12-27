import { useRouter, type RouterHistory } from '@tanstack/react-router'
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

const visitIn = (history: RouterHistory) => history.location.state.__TSR_key ?? ''

export function createVisitState<T>() {
  const visits = new Map<string, Map<string, T>>()
  const followed = new WeakSet<RouterHistory>()
  const keptIn = (history: RouterHistory) => {
    const visit = visitIn(history)
    const kept = visits.get(visit) ?? new Map<string, T>()
    visits.set(visit, kept)
    return kept
  }
  const follow = (history: RouterHistory) => {
    if (followed.has(history)) return
    followed.add(history)
    let visit = visitIn(history)
    history.subscribe(({ action }) => {
      const kept = visits.get(visit)
      visit = visitIn(history)
      if (action.type === 'REPLACE' && kept) visits.set(visit, kept)
    })
  }
  return function useVisitState(
    name: string,
    initial: T,
  ): readonly [T, Dispatch<SetStateAction<T>>] {
    const { history } = useRouter()
    const [value, setValue] = useState<T>(() => {
      const kept = visits.get(visitIn(history))
      return kept?.has(name) ? (kept.get(name) ?? initial) : initial
    })
    useEffect(() => {
      follow(history)
      keptIn(history).set(name, value)
    }, [history, name, value])
    return [value, setValue]
  }
}
