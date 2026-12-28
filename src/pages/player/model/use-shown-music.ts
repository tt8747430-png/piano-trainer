import { useMemo } from 'react'
import { selectScoreView, useSettings } from '@/entities/settings'
import { shownView, viewNeeds } from '@/widgets/score-view'
import type { Performance } from '@piano/music/arrangement'

export function useShownMusic(performance: Performance) {
  const { music } = useSettings(selectScoreView)
  const needs = useMemo(() => viewNeeds(performance), [performance])
  return { needs, shown: shownView(music, needs) }
}
