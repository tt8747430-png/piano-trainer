import { useMediaQuery } from '@/shared/lib'
import { useSettings } from './context'
import { selectScoreView } from './selectors'
import { GRID_CHOICES, type GridBars } from './types'

/** From a phone on its side, a tablet or a laptop: the wide choices, as PlayerDesk draws them. */
const WIDER = '(min-width: 40rem)'

/**
 * The Grid's bars a row and the choices the screen offers (the View panel's Bars per row): two or
 * three on a phone held upright, four or eight from 640px; the learner's choice where the screen
 * offers it, else the screen's first.
 */
export function useGridBars(): { readonly bars: GridBars; readonly choices: readonly GridBars[] } {
  const chosen = useSettings((state) => selectScoreView(state).gridBars)
  const choices = useMediaQuery(WIDER) ? GRID_CHOICES.wide : GRID_CHOICES.narrow
  const bars =
    chosen !== null && (choices as readonly GridBars[]).includes(chosen) ? chosen : choices[0]
  return { bars, choices }
}
