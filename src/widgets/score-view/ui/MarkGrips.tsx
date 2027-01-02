import type { CSSProperties, PointerEvent, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { stretches, useMarkName, type MarkEnd } from '@/features/edit-score'
import { cn, useLatestCallback } from '@piano/ui/lib'
import type { Offset, Tick } from '@piano/music'
import { moveStepped } from '@piano/music/notation'
import { arcPoint, spaceOf, type Marked, type ScoreLayout } from '@piano/ui/score'
import { centreOf, isCurve, markRef, tickNear } from '../model/mark-ref'
import type { MarkGestures } from '../model/sheet-gestures'
import { lineTicks } from '../model/system-bars'
import type { SystemBars } from '../model/system-music'
import { useHeldStaff } from '../model/use-held-staff'
import { useScoreDrag } from '../model/use-score-drag'
import { ScoreEditHandle } from './ScoreEditHandle'
import { useHandleReach } from './use-handle-reach'

const FINGER = 44
const ENDS = ['start', 'end'] as const

function endsOnLine({ kind, tick, to }: Marked, system: SystemBars): readonly MarkEnd[] {
  const length = lineTicks(system)
  if (kind === 'slur')
    return ENDS.filter((end) => (end === 'start' ? tick >= 0 : (to ?? tick) < length))
  if (!kind.startsWith('tie')) return ENDS
  return tick === 0 ? ['end'] : tick >= length ? ['start'] : ENDS
}

type Press = PointerEvent<HTMLSpanElement>

const edgeOf = (mark: Marked, end: MarkEnd) => (end === 'start' ? mark.left : mark.right)

const attaches = (mark: Marked, press: Press): boolean =>
  stretches(mark.kind) && (press.shiftKey || press.pointerType === 'touch')

function endBox(mark: Marked, end: MarkEnd, reach: number) {
  const inner = isCurve(mark.kind) ? reach / 2 : Math.min(reach / 2, (mark.right - mark.left) / 4)
  const spare = reach / 2 - inner
  const width = reach / 2 + inner
  return end === 'start'
    ? { left: mark.left - reach / 2, width, paddingLeft: spare }
    : { left: mark.right - inner, width, paddingRight: spare }
}

function Grip({
  name,
  slot,
  cursor,
  style,
  onPress,
  children,
}: {
  name: string
  slot: 'mark-end' | 'mark-arch'
  cursor: string
  style: CSSProperties
  onPress: (press: Press) => void
  children: ReactNode
}) {
  return (
    <span
      role="presentation"
      title={name}
      aria-label={name}
      data-slot={slot}
      onPointerDown={(press) => {
        if (press.button !== 0) return
        press.stopPropagation()
        onPress(press)
      }}
      onClick={(event) => event.stopPropagation()}
      className={cn(
        'group/handle absolute z-score-handle grid touch-none place-content-center active:cursor-grabbing',
        cursor,
      )}
      style={style}
    >
      {children}
    </span>
  )
}

export function MarkGrips({
  layout,
  system,
  marks,
  gestures,
}: {
  layout: ScoreLayout
  system: SystemBars
  marks: readonly Marked[]
  gestures: MarkGestures
}) {
  const { t } = useTranslation('editor')
  const nameOf = useMarkName()
  const drag = useScoreDrag()
  const { hold, release } = useHeldStaff(layout)
  const nearestNow = useLatestCallback((mark: Marked, x: number) => tickNear(layout, mark.staff, x))
  const stretchNow = useLatestCallback(gestures.onStretch)
  const archNow = useLatestCallback(gestures.onArch)
  const slurEndNow = useLatestCallback(gestures.onSlurEnd)
  const removeNow = useLatestCallback(gestures.onRemove)
  const reach = useHandleReach(FINGER)
  const space = spaceOf(layout)
  const half = space / 2

  const moveEnd = (mark: Marked, end: MarkEnd, press: Press) => {
    const start = gestures.slurEndOf(end)
    let at = start
    let joins = false
    hold(press.currentTarget, mark.staff)
    drag(press, {
      move: ({ dx, dy }) => {
        const to = { x: moveStepped(start.x + dx / half), y: moveStepped(start.y - dy / half) }
        if (to.x === at.x && to.y === at.y) return
        joins = slurEndNow(end, to, joins) || joins
        at = to
      },
      finish: release,
    })
  }

  const stretch = (mark: Marked, end: MarkEnd, press: Press) => {
    const from = markRef(system, mark)
    const edge = edgeOf(mark, end)
    const other = edgeOf(mark, end === 'start' ? 'end' : 'start')
    const written = edge - (gestures.placeOf(from)?.along ?? 0) * half
    let at: Tick | undefined = tickNear(layout, mark.staff, written)
    let joins = false
    drag(press, {
      move: ({ dx }) => {
        const tick = nearestNow(mark, written + dx)
        if (tick === undefined || tick === at) return
        joins = stretchNow(from, end, system.start + tick, joins) || joins
        at = tick
      },
      drop: ({ dx }) => {
        const dropped = edge + dx
        if (end === 'start' ? dropped >= other - space : dropped <= other + space) removeNow()
      },
    })
  }

  const middleOf = (mark: Marked) =>
    mark.arc
      ? arcPoint(mark.arc, 0.5 + gestures.archOf().x / 100)
      : { x: centreOf(mark), y: mark.curve === 'below' ? mark.bottom : mark.top }

  const bend = (mark: Marked, press: Press) => {
    const chord = mark.ends ? (mark.ends.start + mark.ends.end) / 2 : (mark.top + mark.bottom) / 2
    const start = gestures.archOf()
    const depth = start.y || Math.abs(middleOf(mark).y - chord) / half
    const sign = mark.curve === 'below' ? 1 : -1
    const width = Math.max(1, mark.right - mark.left)
    let at: Offset = { x: start.x, y: moveStepped(depth) }
    let joins = false
    hold(press.currentTarget, mark.staff)
    drag(press, {
      move: ({ dx, dy }) => {
        const to = {
          x: Math.round(start.x + (dx / width) * 100),
          y: Math.max(1, moveStepped(depth + (sign * dy) / half)),
        }
        if (to.x === at.x && to.y === at.y) return
        joins = archNow(to, joins) || joins
        at = to
      },
      finish: release,
    })
  }

  return marks.flatMap((mark) => {
    const curve = isCurve(mark.kind)
    const said = { mark: nameOf(mark.kind) }
    const middle = middleOf(mark)
    return [
      mark.kind === 'slur' ? (
        <Grip
          key={`${mark.id} arch`}
          name={t('printed.markArch', said)}
          slot="mark-arch"
          cursor="cursor-move"
          style={{
            left: middle.x - reach / 2,
            top: middle.y - reach / 2,
            width: reach,
            height: reach,
          }}
          onPress={(press) => bend(mark, press)}
        >
          <ScoreEditHandle kind="bend" />
        </Grip>
      ) : null,
      ...((curve && mark.kind !== 'tie') || stretches(mark.kind)
        ? endsOnLine(mark, system)
        : []
      ).map((end) => (
        <Grip
          key={`${mark.id} ${end}`}
          name={t(end === 'start' ? 'printed.markStart' : 'printed.markEnd', said)}
          slot="mark-end"
          cursor={
            mark.kind === 'slur' ? 'cursor-move' : curve ? 'cursor-ns-resize' : 'cursor-ew-resize'
          }
          style={{
            ...endBox(mark, end, reach),
            height: reach,
            top: (mark.ends?.[end] ?? (mark.top + mark.bottom) / 2) - reach / 2,
          }}
          onPress={(press) =>
            curve && !attaches(mark, press)
              ? moveEnd(mark, end, press)
              : stretches(mark.kind) && stretch(mark, end, press)
          }
        >
          <ScoreEditHandle kind={curve ? 'end' : 'edge'} />
        </Grip>
      )),
    ]
  })
}
