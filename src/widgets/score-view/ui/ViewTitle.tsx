import type { ScoreHeader } from '@/entities/piece'
import { hasCredits, SheetCredits, SheetTitle } from '@/shared/ui'

export function ViewTitle({
  title,
  credits,
}: {
  title: string
  credits?: ScoreHeader | undefined
}) {
  return (
    <div data-area="title" className="flex flex-col items-center gap-2">
      <SheetTitle title={title} place="lines" />
      {credits && hasCredits(credits) ? <SheetCredits credits={credits} /> : null}
    </div>
  )
}
