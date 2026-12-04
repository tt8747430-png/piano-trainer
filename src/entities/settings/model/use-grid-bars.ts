import { useMediaQuery } from '@/shared/lib'
import { useSettings } from './context'
import { selectScoreView } from './selectors'
import { GRID_CHOICES, type GridBars } from './types'

const WIDER = '(min-width: 40rem)'

export function useGridBars(): { readonly bars: GridBars; readonly choices: readonly GridBars[] } {
  const chosen = useSettings((state) => selectScoreView(state).gridBars)
  const choices = useMediaQuery(WIDER) ? GRID_CHOICES.wide : GRID_CHOICES.narrow
  const bars =
    chosen !== null && (choices as readonly GridBars[]).includes(chosen) ? chosen : choices[0]
  return { bars, choices }
}
