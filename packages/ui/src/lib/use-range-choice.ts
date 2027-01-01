import { useEffect, useRef } from 'react'

export interface RangeChoice<Id> {
  readonly has: (id: Id) => boolean
  readonly choose: (ids: readonly Id[], on: boolean) => void
}

export function useRangeChoice<Id>(
  ids: readonly Id[],
  choice: RangeChoice<Id> | undefined,
): (id: Id, range: boolean) => void {
  const last = useRef<Id | null>(null)
  const chosen = choice && ids.find(choice.has)
  const none = chosen === undefined
  useEffect(() => {
    if (none) last.current = null
  }, [none])
  return (id, range) => {
    const start = last.current ?? chosen
    const from = range && start !== undefined ? ids.indexOf(start) : -1
    const to = ids.indexOf(id)
    last.current = id
    choice?.choose(
      from === -1 ? [id] : ids.slice(Math.min(from, to), Math.max(from, to) + 1),
      !choice.has(id),
    )
  }
}
