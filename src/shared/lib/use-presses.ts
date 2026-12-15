import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Midi } from '@/shared/lib/music'

export const SHORTEST_PRESS_MS = 150

type Press = object

const NOTHING: ReadonlyMap<Press, Midi> = new Map()
const NONE: ReadonlySet<Midi> = new Set()

export function usePresses<Id>(): {
  keys: ReadonlySet<Midi>
  press: (id: Id, key: Midi) => void
  release: (id: Id) => void
  releaseAll: () => void
} {
  const [down, setDown] = useState(NOTHING)
  const held = useRef(new Map<Id, Press>())
  const young = useRef(new Map<Press, { timer: ReturnType<typeof setTimeout>; letGo: boolean }>())

  useEffect(() => {
    const pending = young.current
    return () => pending.forEach(({ timer }) => clearTimeout(timer))
  }, [])

  const end = useCallback(
    (press: Press) =>
      setDown((presses) => {
        if (!presses.has(press)) return presses
        const rest = new Map(presses)
        rest.delete(press)
        return rest.size === 0 ? NOTHING : rest
      }),
    [],
  )

  const release = useCallback(
    (id: Id) => {
      const press = held.current.get(id)
      if (press === undefined) return
      held.current.delete(id)
      const youth = young.current.get(press)
      if (youth) youth.letGo = true
      else end(press)
    },
    [end],
  )

  const press = useCallback(
    (id: Id, key: Midi) => {
      release(id)
      const press: Press = {}
      held.current.set(id, press)
      setDown((presses) => new Map(presses).set(press, key))
      const timer = setTimeout(() => {
        const letGo = young.current.get(press)?.letGo
        young.current.delete(press)
        if (letGo) end(press)
      }, SHORTEST_PRESS_MS)
      young.current.set(press, { timer, letGo: false })
    },
    [release, end],
  )

  const releaseAll = useCallback(() => {
    for (const id of [...held.current.keys()]) release(id)
  }, [release])

  const keys = useMemo(() => (down.size === 0 ? NONE : new Set(down.values())), [down])
  return { keys, press, release, releaseAll }
}
