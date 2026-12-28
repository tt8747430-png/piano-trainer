import { ScoreSkeleton } from './score/ScoreSkeleton'
import { Skeleton } from '../Skeleton'

const SYSTEMS = 3
const SCALE = 0.62

export function SongPreviewSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <Skeleton className="h-4 w-36 rounded-full" />
        <Skeleton className="h-11 w-22 rounded-full" />
      </div>
      <div className="flex flex-col gap-10 rounded-card bg-card px-4 pt-6 pb-8 shadow-(--none)">
        <Skeleton className="mx-auto h-7 w-3/5 rounded-full" />
        {Array.from({ length: SYSTEMS }, (_, at) => (
          <ScoreSkeleton key={at} systems={1} staves={2} scale={SCALE} />
        ))}
      </div>
    </div>
  )
}
