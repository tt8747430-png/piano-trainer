import { ScoreEditHandle } from './ScoreEditHandle'
import { useLatestCallback } from '@piano/ui/lib'
import { useHandleReach } from './use-handle-reach'
import { useTouchTarget } from './use-touch-target'
import { useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { NoteVoice, Tick } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import type { ScoreLayout } from '@piano/ui/score'
import { distanceTo } from '../model/nearest-mark'
import { voicePlaceOf, type SheetGestures } from '../model/sheet-gestures'
import type { SystemBars } from '../model/system-music'
import { isTap, tapUnder } from '../model/tap-through'
import { useScoreDrag, type Dragged } from '../model/use-score-drag'

const REACH = 10
const LIFT = 6
const CATCH = 14

export function ArcGrip({
  layout,
  system,
  caret,
  staff,
  voice,
  onArc,
}: {
  layout: ScoreLayout
  system: SystemBars
  caret: Tick
  staff: StaffId
  voice: NoteVoice
  onArc: SheetGestures['onArc']
}) {
  const drag = useScoreDrag()
  const reach = useHandleReach(useTouchTarget())
  const { t } = useTranslation('editor')
  const arcNow = useLatestCallback(onArc)
  const [pen, setPen] = useState<{ x: number; y: number } | null>(null)
  const heads = (layout.heads ?? []).filter((head) => head.staff === staff)
  const atCaret = heads.filter((head) => head.tick === caret)
  const inHand = atCaret.filter((head) => head.voice === voice)
  const low = (inHand.length > 0 ? inHand : atCaret).toSorted((a, b) => b.bottom - a.bottom)[0]
  const column = (layout.columns ?? []).find(
    (each) => each.staff === staff && each.tick === caret && each.voice === low?.voice,
  )
  if (!low || !column) return null
  const up = column.tip ? column.tip.y < low.top : column.top < low.top - 1
  const side = up ? 1 : -1
  const start = { x: low.right + 2, y: (up ? low.bottom : low.top) + side * 2 }
  const end = { x: low.right + REACH, y: (low.top + low.bottom) / 2 }
  const grab = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    event.preventDefault()
    const penAt = ({ dx, dy }: Dragged) => ({ x: end.x + dx, y: end.y + dy })
    drag(event, {
      move: (by) => setPen(penAt(by)),
      drop: (by) => {
        if (isTap(event, by.event)) return tapUnder(by.event)
        const drop = penAt(by)
        const onto = heads
          .filter((head) => head.tick !== caret)
          .map((head) => ({ head, far: distanceTo(head, drop.x, drop.y) }))
          .filter(({ far }) => far <= CATCH)
          .toSorted((a, b) => a.far - b.far)[0]?.head
        if (!onto) return
        const [from, to] = onto.tick > caret ? [caret, onto.tick] : [onto.tick, caret]
        const line = heads.filter((head) => head.voice === low.voice)
        const at = (tick: Tick) => line.filter((head) => head.tick === tick)
        const tie =
          onto.voice === low.voice &&
          !line.some((head) => head.tick > from && head.tick < to) &&
          at(from).some((head) =>
            at(to).some(({ midi }) => midi !== undefined && midi === head.midi),
          )
        arcNow(voicePlaceOf(low), system.start + from, system.start + to, tie)
      },
      finish: () => setPen(null),
    })
  }
  const bend = pen ? (pen.x - start.x) / 4 : 0
  return (
    <>
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 z-score-grip overflow-visible text-chosen-edge"
        width="100%"
        height="100%"
      >
        {pen ? (
          <path
            d={`M${start.x} ${start.y} Q${(start.x + pen.x) / 2} ${(start.y + pen.y) / 2 + side * (LIFT + Math.abs(bend) / 2)} ${pen.x} ${pen.y}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        ) : null}
        <ScoreEditHandle kind="arc" x={(pen ?? end).x} y={(pen ?? end).y} />
      </svg>
      <span
        role="presentation"
        title={t('arcGrip')}
        data-slot="arc-grip"
        onPointerDown={grab}
        className="absolute z-score-grip cursor-crosshair touch-none rounded-control"
        style={{
          left: Math.max(low.right, end.x - reach / 2),
          top: end.y - reach / 2,
          width: Math.min(REACH, reach / 2) + reach / 2,
          height: reach,
        }}
      />
    </>
  )
}
