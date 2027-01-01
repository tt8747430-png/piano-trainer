import { useCallback, useEffect, useEffectEvent, useState } from 'react'
import {
  printedBarStart,
  type CreditsFrom,
  type EditSearch,
  type ScoreEditorValue,
} from '@/features/edit-score'
import { barsOf } from '@/entities/piece'
import { useSetSearch } from '@/shared/lib'

export type EditorOpening = Pick<EditSearch, 'bar' | 'flow' | 'credits'>

export function useEditorAddress(
  store: ScoreEditorValue['store'],
  { bar, flow, credits = false }: EditorOpening,
) {
  const setSearch = useSetSearch<EditSearch>()
  const goToBar = useCallback(
    (printed: number) => {
      const tick = printedBarStart(store.getState().draft, printed)
      if (tick !== null) store.dispatch({ type: 'place', tick, layer: store.getState().layer })
    },
    [store],
  )
  const openAt = useEffectEvent((position: number) => {
    const start = barsOf(store.getState().draft)[position - 1]?.start
    if (start !== undefined)
      store.dispatch({ type: 'place', tick: start, layer: store.getState().layer })
    setSearch({ bar: undefined })
  })
  useEffect(() => {
    if (bar !== undefined) openAt(bar)
  }, [bar])
  useEffect(() => {
    if (flow) setSearch({ flow: undefined })
  }, [flow, setSearch])
  const [creditsFrom, setCredits] = useState<CreditsFrom | null>(credits ? 'score' : null)
  useEffect(() => {
    if (credits) setSearch({ credits: undefined })
  }, [credits, setSearch])
  return { goToBar, creditsFrom, setCredits }
}
