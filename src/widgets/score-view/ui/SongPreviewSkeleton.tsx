import { ScoreSkeleton } from '@/shared/ui/score/ScoreSkeleton'
import { Skeleton } from '@/shared/ui'

const SYSTEMS = 3
const SCALE = 0.62

export function SongPreviewSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-4">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <Skeleton className="h-4 w-36 rounded-pill" />
        <Skeleton className="h-11 w-22 rounded-pill" />
      </div>
      <div className="flex flex-col gap-10 rounded-card bg-card px-4 pt-6 pb-8 shadow-(--elevation-page)">
        <Skeleton className="mx-auto h-7 w-3/5 rounded-pill" />
        {Array.from({ length: SYSTEMS }, (_, at) => (
          <ScoreSkeleton key={at} systems={1} staves={2} scale={SCALE} />
        ))}
      </div>
    </div>
  )
}
