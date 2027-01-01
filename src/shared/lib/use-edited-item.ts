import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { sameValue } from './same-value'
import { useRestingSave } from './use-resting-save'

export interface ChangedElsewhere<T> {
  readonly theirs: T
  readonly before: T
}

interface EditedItem<T> {
  stored(): T | undefined
  readonly subscribe: (listener: () => void) => () => void
  write(mine: T, elsewhere: ChangedElsewhere<T> | null): void
  reopen(now: T): void
}

export function useEditedItem<T>({ stored, subscribe, write, reopen }: EditedItem<T>) {
  const [opened] = useState(stored)
  const known = useRef(opened)
  const writing = useRef(false)
  const saving = useRestingSave((mine: T) => {
    const before = known.current
    const theirs = stored()
    writing.current = true
    write(
      mine,
      before === undefined || theirs === undefined || sameValue(theirs, before)
        ? null
        : { theirs, before },
    )
    writing.current = false
    known.current = stored()
  })
  const { waiting } = saving
  const changed = useEffectEvent(() => {
    if (writing.current || waiting()) return
    const now = stored()
    if (now === undefined || sameValue(now, known.current)) return
    known.current = now
    reopen(now)
  })
  useEffect(() => subscribe(() => changed()), [subscribe])
  return saving
}
