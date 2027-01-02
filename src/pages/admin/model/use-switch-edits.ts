import { useState } from 'react'
import type { FeatureSwitch } from '@/shared/api/admin'
import type { NetResult } from '@/shared/api/network'
import { useAdmin } from '@/shared/lib/admin'
import { createInTurn } from '@/shared/lib'

interface Edit {
  readonly shown: FeatureSwitch
  readonly kept?: FeatureSwitch
}

const NO_EDITS: ReadonlyMap<string, Edit> = new Map()

function answeredEdit(
  edits: ReadonlyMap<string, Edit>,
  feature: FeatureSwitch,
  saved: boolean,
): ReadonlyMap<string, Edit> {
  const edit = edits.get(feature.key)
  if (!edit) return edits
  const next = new Map(edits)
  if (saved) return next.set(feature.key, { ...edit, kept: feature })
  if (edit.shown !== feature) return edits
  if (edit.kept) return next.set(feature.key, { shown: edit.kept, kept: edit.kept })
  next.delete(feature.key)
  return next
}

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
    setEdits((was) => new Map(was).set(feature.key, { ...was.get(feature.key), shown: feature }))
    setWaiting((count) => count + 1)
    void inTurn(() => admin.saveSwitch(feature)).then((result) => {
      setWaiting((count) => count - 1)
      setEdits((was) => answeredEdit(was, feature, result.ok))
      after(result)
    })
  }
  return { switches: saved.map((each) => edits.get(each.key)?.shown ?? each), save }
}
