import { lazy, Suspense, useRef, type ComponentProps } from 'react'
import { useNear } from '../lib/use-near'
import { loadScoreView } from './score/load'
import { drawnStaves } from './score/drawn-staves'
import { scoreHeight } from './score/size'
import { ScoreSkeleton } from './score/ScoreSkeleton'

const ScoreView = lazy(() => loadScoreView().then((module) => ({ default: module.ScoreView })))

export function LazyScoreView({
  scale = 1,
  fingers = false,
  ...props
}: Omit<ComponentProps<typeof ScoreView>, 'scale' | 'fingers'> & {
  scale?: number
  fingers?: boolean
}) {
  const place = useRef<HTMLDivElement>(null)
  const shown = useNear(place)
  const drawn = drawnStaves(props.score, props.staff, props.staves)
  const count = drawn.length
  const space = (
    <ScoreSkeleton
      place={place}
      systems={1}
      staves={count}
      height={scoreHeight(props.score, drawn, props.gap)}
      scale={scale}
      bars={props.bars}
    />
  )
  if (!shown) return space
  return (
    <Suspense fallback={space}>
      <ScoreView {...props} scale={scale} fingers={fingers} />
    </Suspense>
  )
}
