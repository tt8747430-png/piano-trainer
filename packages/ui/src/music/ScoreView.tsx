import { useRef, type ComponentProps, type ReactNode } from 'react'
import { loadedPart } from '../lib/loaded-part'
import { useNear } from '../lib/use-near'
import type { EngravedScore } from './score/EngravedScore'
import { loadEngravedScore } from './score/load'
import { drawnStaves } from './score/drawn-staves'
import { scoreHeight } from './score/size'
import { ScoreSkeleton } from './score/ScoreSkeleton'
import { useEngraving } from './score/engraving-count'
import { SheetStatus } from './score/SheetStatus'

const LoadedScore = loadedPart(() => loadEngravedScore().then((module) => module.EngravedScore))

const A_SCREEN_AHEAD = '100%'

function Opening({ children }: { children: ReactNode }) {
  useEngraving(true)
  return children
}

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
      width={props.waitingWidth ?? props.fill}
      scale={scale}
      bars={props.bars}
    />
  )
  return (
    <SheetStatus>
      {near ? (
        <LoadedScore waiting={<Opening>{space}</Opening>} props={{ ...props, scale, fingers }} />
      ) : (
        space
      )}
    </SheetStatus>
  )
}
