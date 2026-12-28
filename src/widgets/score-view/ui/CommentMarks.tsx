import { Fragment } from 'react'
import { MessageSquare } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { staffLayer } from '@/entities/piece'
import { spaceOf, type ScoreLayout } from '@piano/ui/score'
import type { SheetComments } from '../model/sheet-comments'
import { placeXOf } from '../model/system-bars'
import { staffOfLayer, systemEnd, type SystemBars } from '../model/system-music'
import { reaching } from '../model/target-box'
import { ScoreTarget } from './ScoreTarget'
import { useTouchTarget } from './use-touch-target'

export function CommentMarks({
  layout,
  system,
  comments,
}: {
  layout: ScoreLayout
  system: SystemBars
  comments: SheetComments
}) {
  const { t } = useTranslation('editor')
  const least = useTouchTarget()
  const xOf = placeXOf(layout, system)
  const end = systemEnd(system)
  const size = spaceOf(layout) * 2.5
  return comments.list.map((comment) => {
    const lines = staffOfLayer(layout.staves, staffLayer(comment.staff))
    if (!lines || comment.at < system.start || comment.at >= end) return null
    const mark = {
      left: xOf(comment.at) - size / 2,
      top: lines.top - size * 1.6,
      width: size,
      height: size,
    }
    return (
      <Fragment key={comment.id}>
        <span
          aria-hidden
          data-chosen={comments.chosen === comment.id || undefined}
          className="pointer-events-none absolute z-score-zone grid place-items-center rounded-inner bg-link/15 text-link data-chosen:bg-link data-chosen:text-background"
          style={mark}
        >
          <MessageSquare className="size-[70%]" />
        </span>
        <ScoreTarget
          name={t('comments.marker', { text: comment.text })}
          box={reaching(mark, least)}
          ring={mark}
          onClick={() => comments.onChoose(comment.id)}
        />
      </Fragment>
    )
  })
}
