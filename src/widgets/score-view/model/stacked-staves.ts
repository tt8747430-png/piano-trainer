import type { ScoreLayout } from '@piano/ui/score'

export const stackedStaves = ({ staves }: Pick<ScoreLayout, 'staves'>) =>
  Object.values(staves)
    .flatMap((lines) => (lines ? [lines] : []))
    .toSorted((a, b) => a.top - b.top)
