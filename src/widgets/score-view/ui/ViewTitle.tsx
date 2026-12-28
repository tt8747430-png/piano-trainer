import { LINES_HEAD, ScoreCredits, ScoreTitle } from '@piano/ui/music'
import type { SheetHeader } from '@/entities/piece'
import { AREA_HOOK } from '@piano/ui'

export function ViewTitle({
  title,
  credits,
}: {
  title: string
  credits?: SheetHeader | undefined
}) {
  return (
    <div {...AREA_HOOK.on('title')} className={LINES_HEAD}>
      <ScoreTitle title={title} credits={credits} place="lines" />
      <ScoreCredits credits={credits} place="lines" />
    </div>
  )
}
