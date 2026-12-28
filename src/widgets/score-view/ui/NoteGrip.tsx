import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { GRIP_HOOK } from '@piano/ui/lib'
import type { Tick } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import { spaceOf, xAtTick, type ScoreLayout } from '@piano/ui/score'

const REACH = { before: 14, after: 22, over: 16 } as const

type Handlers = Pick<
  ComponentProps<'div'>,
  'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'
>

export function NoteGrip({
  layout,
  caret,
  staff,
  onHeads,
  ...handlers
}: Handlers & {
  layout: ScoreLayout
  caret: Tick
  staff: StaffId
  onHeads: boolean
}) {
  const { t } = useTranslation('editor')
  const lines = layout.staves[staff]
  if (!lines) return null
  const heads = onHeads
    ? (layout.heads ?? []).filter((head) => head.staff === staff && head.tick === caret)
    : []
  const top = Math.min(lines.top, ...heads.map((head) => head.top)) - REACH.over
  const bottom = Math.max(lines.bottom, ...heads.map((head) => head.bottom)) + REACH.over
  const around = spaceOf(layout) / 2
  const grip = {
    'aria-hidden': true,
    'data-slot': 'note-grip',
    ...GRIP_HOOK.on(),
    title: t('sheet.drag'),
    ...handlers,
  }
  return (
    <>
      <div
        {...grip}
        className="absolute z-score-target cursor-move touch-none active:cursor-grabbing rounded-control"
        style={{
          left: xAtTick(layout, caret) - REACH.before,
          width: REACH.before + REACH.after,
          top,
          height: bottom - top,
        }}
      />
      {heads.map((head) => (
        <div
          key={head.id}
          {...grip}
          className="absolute z-score-grip cursor-move touch-none active:cursor-grabbing rounded-control"
          style={{
            left: head.left - around,
            width: head.right - head.left + 2 * around,
            top: head.top - around,
            height: head.bottom - head.top + 2 * around,
          }}
        />
      ))}
    </>
  )
}
