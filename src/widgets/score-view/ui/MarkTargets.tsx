import { Fragment, useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { movesAlong, sameMark, type MarkRef, useMarkName } from '@/features/edit-score'
import { staffLayer } from '@/entities/piece'
import { cn, zoomOf } from '@piano/ui/lib'
import { hasFinePointer } from '@/shared/lib'
import type { Extent, Marked, ScoreLayout } from '@piano/ui/score'
import { curveBand } from '../model/curve-band'
import { fieldOfMark } from '../model/field-of-mark'
import { attachmentBox } from '../model/field-place'
import { centreOf, isCurve, markRef } from '../model/mark-ref'
import { nearestMark, overlapsAny } from '../model/nearest-mark'
import type { MarkGestures } from '../model/sheet-gestures'
import { barNumberAt } from '../model/system-bars'
import type { SystemBars } from '../model/system-music'
import { boxAround, reaching } from '../model/target-box'
import { ChosenFrame, GuideLine } from './DragGuides'
import { DragReadout } from './DragReadout'
import { HairpinGrip } from './HairpinGrip'
import { MarkGrips } from './MarkGrips'
import { ScoreTarget } from './ScoreTarget'
import { TEXT_MARKS, useMarkDrag, type TextGuides } from './use-mark-drag'
import { useTouchTarget } from './use-touch-target'

const REACH = 6
const TOUCH_REACH = 14
const PAD = 3
const GUIDE_PAST = 24

const framed = (box: TextGuides['frame']) => ({
  left: box.left - PAD,
  top: box.top - PAD,
  width: box.width + 2 * PAD,
  height: box.height + 2 * PAD,
})

export function MarkTargets({
  layout,
  system,
  chosen: chosenMarks,
  held,
  gestures,
}: {
  layout: ScoreLayout
  system: SystemBars
  chosen: readonly MarkRef[]
  held: readonly Extent[]
  gestures: MarkGestures
}) {
  const { t } = useTranslation('editor')
  const least = useTouchTarget()
  const [touch] = useState(() => !hasFinePointer())
  const nameOf = useMarkName()
  const isChosen = (mark: Marked) =>
    chosenMarks.some((each) => sameMark(each, markRef(system, mark)))
  const { onPress, guides } = useMarkDrag({ layout, system, gestures, isChosen })
  const openField = (mark: Marked) => () => {
    const field = fieldOfMark(mark)
    if (field) gestures.onOpen(field, system.start + mark.tick, staffLayer(mark.staff))
  }
  const shown = (layout.marks ?? []).map((mark) => {
    const chosen = isChosen(mark)
    const text = TEXT_MARKS.has(mark.kind)
    const name = t('printed.markAt', {
      mark: nameOf(mark.kind),
      bar: barNumberAt(system, system.start + mark.tick),
    })
    const reach = touch && mark.arc ? TOUCH_REACH : REACH
    const box = boxAround(mark, reach)
    const area = touch && !isCurve(mark.kind) ? reaching(box, least) : box
    const under = (event: MouseEvent<HTMLButtonElement>) => {
      const at = event.currentTarget.getBoundingClientRect()
      const zoom = zoomOf(event.currentTarget)
      return nearestMark(
        mark,
        layout.marks ?? [],
        area.left + (event.clientX - at.left) / zoom,
        area.top + (event.clientY - at.top) / zoom,
      )
    }
    const target = (
      <ScoreTarget
        name={name}
        box={area}
        band={mark.arc ? curveBand(mark.arc, box, reach) : undefined}
        drags={chosen || overlapsAny(area, held)}
        aria-pressed={chosen}
        className={cn(
          !isCurve(mark.kind) && 'z-score-mark',
          (text || isCurve(mark.kind)) && 'reacts-not',
        )}
        data-slot="mark-target"
        onPointerDown={(event) => onPress(under(event), event)}
        onClick={(event) => event.stopPropagation()}
        onDoubleClick={(event) => openField(under(event))()}
      />
    )
    const attached =
      chosen && movesAlong(mark.kind) ? attachmentBox(layout, mark.staff, mark.tick) : undefined
    return (
      <Fragment key={mark.id}>
        {target}
        {text && chosen && !guides ? (
          <ChosenFrame
            style={{
              ...framed({
                left: mark.left,
                top: mark.top,
                width: mark.right - mark.left,
                height: mark.bottom - mark.top,
              }),
            }}
          />
        ) : null}
        {attached ? <AttachmentLine mark={mark} to={attached} /> : null}
        {chosen && chosenMarks.length === 1 && mark.kind === 'dynamic' ? (
          <HairpinGrip layout={layout} system={system} dynamic={mark} onWedge={gestures.onWedge} />
        ) : null}
      </Fragment>
    )
  })
  return (
    <>
      {shown}
      <MarkGrips
        layout={layout}
        system={system}
        marks={chosenMarks.length === 1 ? (layout.marks ?? []).filter(isChosen) : []}
        gestures={gestures}
      />
      {guides ? (
        <>
          {guides.ys.map((at) => (
            <GuideLine key={`y${at}`} along="row" style={{ top: at }} />
          ))}
          {guides.xs.map((at) => (
            <GuideLine
              key={`x${at}`}
              along="column"
              style={{
                left: at,
                top: guides.frame.top - GUIDE_PAST,
                height: guides.frame.height + 2 * GUIDE_PAST,
              }}
            />
          ))}
          <ChosenFrame style={{ ...framed(guides.frame) }} />
          <DragReadout
            left={guides.frame.left - PAD}
            top={guides.frame.top - PAD - 6}
            place={guides.place}
          />
        </>
      ) : null}
    </>
  )
}

function AttachmentLine({ mark, to }: { mark: Extent; to: Extent }) {
  const x2 = centreOf(to)
  const x1 = Math.min(mark.right, Math.max(mark.left, x2))
  const below = mark.top >= to.bottom
  const y1 = below ? mark.top : mark.bottom
  const y2 = below ? to.bottom : to.top
  const left = Math.min(x1, x2) - 1
  const top = Math.min(y1, y2) - 1
  return (
    <svg
      aria-hidden
      data-slot="attachment-line"
      className="pointer-events-none absolute z-score-zone overflow-visible text-chosen-edge"
      style={{ left, top, width: Math.abs(x2 - x1) + 2, height: Math.abs(y2 - y1) + 2 }}
    >
      <line
        x1={x1 - left}
        y1={y1 - top}
        x2={x2 - left}
        y2={y2 - top}
        stroke="currentColor"
        strokeWidth={1}
        strokeDasharray="3 2"
      />
      <rect x={x2 - left - 2} y={y2 - top - 2} width={4} height={4} fill="currentColor" />
    </svg>
  )
}
