import { lazy, Suspense, useRef, type ComponentProps } from 'react'
import { useNear } from '../lib/use-near'
import { loadEngravedScore } from './score/load'
import { drawnStaves } from './score/drawn-staves'
import { scoreHeight } from './score/size'
import { ScoreSkeleton } from './score/ScoreSkeleton'

const EngravedScore = lazy(() =>
  loadEngravedScore().then((module) => ({ default: module.EngravedScore })),
)

const A_SCREEN_AHEAD = '100%'

export function ScoreView({
  scale = 1,
  fingers = false,
  draw = 'near',
  ...props
}: Omit<ComponentProps<typeof EngravedScore>, 'scale' | 'fingers'> & {
  scale?: number
  fingers?: boolean
  draw?: 'near' | 'now'
}) {
  const place = useRef<HTMLDivElement>(null)
  const near = useNear(place, draw === 'now' || props.playhead !== undefined, A_SCREEN_AHEAD)
  const drawn = drawnStaves(props.score, props.staff, props.staves)
  const space = (
    <ScoreSkeleton
      place={place}
      systems={1}
      staves={drawn.length}
      height={scoreHeight(props.score, drawn, props.gap)}
      scale={scale}
      bars={props.bars}
    />
  )
  if (!near) return space
  return (
    <Suspense fallback={space}>
      <EngravedScore {...props} scale={scale} fingers={fingers} />
    </Suspense>
  )
}
