import { useSyncExternalStore } from 'react'
import { TABLET, useMediaQuery } from '@piano/ui/lib'
import { useSettings } from './context'
import { selectScoreView } from './selectors'
import { GRID_CHOICES, type GridBars } from './types'

let fitting: readonly number[] | null = null
const listeners = new Set<() => void>()

export function gridBarsFit(fits: readonly number[] | null) {
  if (fits?.join() === fitting?.join()) return
  fitting = fits
  for (const listener of listeners) listener()
}

const onFit = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

interface GridChoice {
  readonly bars: GridBars
  readonly fits: boolean
}

export function useGridBars(): {
  readonly bars: GridBars
  readonly choices: readonly GridChoice[]
} {
  const chosen = useSettings((state) => selectScoreView(state).gridBars)
  const fits = useSyncExternalStore(onFit, () => fitting)
  const all: readonly GridBars[] = useMediaQuery(TABLET) ? GRID_CHOICES.wide : GRID_CHOICES.narrow
  const [least = 4] = all
  const choices = all.map((bars) => ({
    bars,
    fits: bars === least || fits === null || fits.includes(bars),
  }))
  const kept = choices.find(({ bars, fits: room }) => room && bars === chosen)
  return { bars: kept?.bars ?? least, choices }
}
