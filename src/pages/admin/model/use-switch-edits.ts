import { useState } from 'react'
import type { FeatureSwitch } from '@/shared/api/admin'
import type { NetResult } from '@/shared/api/network'
import { useAdmin } from '@/shared/lib/admin'
import { createInTurn } from '@/shared/lib'

const NO_EDITS: ReadonlyMap<string, FeatureSwitch> = new Map()

export function useSwitchEdits(
  saved: readonly FeatureSwitch[],
  after: (result: NetResult<void>) => void,
) {
  const admin = useAdmin()
  const [inTurn] = useState(createInTurn)
  const [edits, setEdits] = useState(NO_EDITS)
  const [waiting, setWaiting] = useState(0)
  const [read, setRead] = useState(saved)
  if (read !== saved && waiting === 0) {
    setRead(saved)
    setEdits(NO_EDITS)
  }
  const save = (feature: FeatureSwitch) => {
    setEdits((was) => new Map(was).set(feature.key, feature))
    setWaiting((count) => count + 1)
    void inTurn(() => admin.saveSwitch(feature)).then((result) => {
      setWaiting((count) => count - 1)
      after(result)
    })
  }
  return { switches: saved.map((each) => edits.get(each.key) ?? each), save }
}
