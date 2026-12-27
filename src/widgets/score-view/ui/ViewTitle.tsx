import { hasCredits, LINES_HEAD, SheetCredits, SheetTitle } from '@piano/ui/music'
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
      <SheetTitle title={title} place="lines" />
      {credits && hasCredits(credits) ? <SheetCredits credits={credits} /> : null}
    </div>
  )
}
