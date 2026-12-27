import { lazy, Suspense, useEffect, useRef, useState, type ComponentProps } from 'react'
import { loadScoreView } from './score/load'
import { drawnStaves } from './score/drawn-staves'
import { scoreHeight } from './score/size'
import { ScoreSkeleton } from './score/ScoreSkeleton'

const ScoreView = lazy(() => loadScoreView().then((module) => ({ default: module.ScoreView })))

const NEAR = '200px'

export function LazyScoreView({
  scale = 1,
  fingers = false,
  ...props
}: Omit<ComponentProps<typeof ScoreView>, 'scale' | 'fingers'> & {
  scale?: number
  fingers?: boolean
}) {
  const place = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const element = place.current
    if (shown || !element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setShown(true)
      },
      { rootMargin: NEAR },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [shown])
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
