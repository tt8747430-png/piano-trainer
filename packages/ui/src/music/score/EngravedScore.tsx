import { useContext, useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { useLabelPx } from './chord-lift'
import { useTranslation } from 'react-i18next'
import type { Midi, Tick, TimeSignature } from '@piano/music'
import type { NextSystem, Score, StaffId, StaffLabels } from '@piano/music/notation'
import { usePageText } from '../page-text'
import { useSameWhileEqual } from '../../use-same-while-equal'
import { CrispLines } from './CrispLines'
import { useDrawnHeight } from './drawn-height'
import { drawnStaves } from './drawn-staves'
import { LABEL_BASELINE } from './label-row'
import type { ScoreLayout } from './layout'
import { Playhead, type ScorePlayhead } from './Playhead'
import { ScoreMarks } from './ScoreMarks'
import type { HeldNote, ScoreMark } from './selection'
import { scoreHeight } from './size'
import { ScoreSkeleton, type SkeletonBars } from './ScoreSkeleton'
import { useEngraving } from './engraving-count'
import { drawScore } from './verovio/draw'
import { chosenParts } from './verovio/svg-chosen'
import { markRanges } from './verovio/svg-range'
import { markHidden } from './hidden-marks'
import { useScoreLook } from './score-look'
import { useTemposApart } from './use-tempos-apart'
import './score.css'
import { OWN_TIP_HOOK, SLOT_HOOK } from '../../lib/dom-hooks'
import { NoteSpelling } from '../../lib/note-spelling'
import { useReportError } from '../../lib/report-error'

type Engraving =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly layout: ScoreLayout }
  | { readonly status: 'error' }

export function EngravedScore({
  score,
  scale,
  fingers,
  names = false,
  muted,
  staff,
  staves,
  timeBefore,
  next,
  labels,
  selected,
  fill,
  waitingWidth,
  stretchLastPast,
  uncrowded,
  gap,
  spread,
  labelRow,
  labelSize = 1,
  bars,
  marks,
  playhead,
  settled,
  children,
}: {
  marks?: ((layout: ScoreLayout) => readonly ScoreMark[]) | undefined
  playhead?: ScorePlayhead | undefined
  settled?: ReactNode
  gap?: number | undefined
  spread?: number | undefined
  labelRow?: number | undefined
  labelSize?: number | undefined
  bars?: SkeletonBars | undefined
  score: Score
  scale: number
  fingers: boolean
  names?: boolean
  muted?: StaffId | undefined
  staff?: StaffId | undefined
  staves?: readonly StaffId[] | undefined
  timeBefore?: TimeSignature | undefined
  next?: NextSystem | undefined
  labels?: StaffLabels | undefined
  fill?: number | undefined
  waitingWidth?: number | undefined
  stretchLastPast?: number | undefined
  uncrowded?: boolean | undefined
  selected?:
    | {
        readonly staff?: StaffId
        readonly more?: readonly StaffId[]
        readonly from: Tick
        readonly to: Tick
        readonly midi?: Midi | undefined
        readonly grace?: boolean | undefined
        readonly held?: readonly HeldNote[] | undefined
        readonly marks?: readonly string[] | undefined
      }
    | undefined
  children?: (layout: ScoreLayout) => ReactNode
}) {
  const { t } = useTranslation('music')
  const report = useReportError()
  const sheet = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const [engraving, setEngraving] = useState<Engraving>({ status: 'loading' })
  useEngraving(engraving.status === 'loading')
  const beforeCount = timeBefore?.count
  const beforeUnit = timeBefore?.unit
  const nextSystem = useSameWhileEqual<NextSystem | undefined>(
    next
      ? {
          key: next.key,
          time: next.time,
          clefs: next.clefs,
          meterChange: next.meterChange,
          timeAnnounced: next.timeAnnounced,
        }
      : undefined,
  )
  const shownLabels = useSameWhileEqual(labels)
  const drawn = useSameWhileEqual(drawnStaves(score, staff, staves))
  const { font, notation, text: styles, ranges, ...look } = useScoreLook()
  const hiddenShown = look.hiddenMarks === 'shown'
  const answersHidden = look.answers === 'hidden'
  const text = usePageText()
  const spell = useContext(NoteSpelling)
  const tempoPx = useLabelPx(labelSize)
  const leaveOut = useEffectEvent((svg: Element) =>
    markHidden(svg, score, { shown: hiddenShown, answers: answersHidden }),
  )

  useEffect(() => {
    const element = host.current
    if (!element) return
    const stopped = new AbortController()
    drawScore(
      score,
      element,
      {
        scale,
        fingers,
        names,
        spell,
        staves: drawn,
        timeBefore:
          beforeCount === undefined || beforeUnit === undefined
            ? undefined
            : { count: beforeCount, unit: beforeUnit },
        next: nextSystem,
        labels: shownLabels,
        fill,
        stretchLastPast,
        uncrowded,
        gap,
        spread,
        tempo:
          labelRow === undefined
            ? undefined
            : { line: labelRow - tempoPx * LABEL_BASELINE, size: tempoPx },
        styles,
        font,
        style: notation,
        beforeShown: leaveOut,
      },
      stopped.signal,
    )
      .then((layout) => {
        if (!stopped.signal.aborted) setEngraving({ status: 'ready', layout })
      })
      .catch((error: unknown) => {
        if (stopped.signal.aborted) return
        report(error, window.location.pathname)
        element.replaceChildren()
        setEngraving({ status: 'error' })
      })
    return () => stopped.abort()
  }, [
    score,
    scale,
    fingers,
    names,
    spell,
    drawn,
    beforeCount,
    beforeUnit,
    nextSystem,
    shownLabels,
    fill,
    stretchLastPast,
    uncrowded,
    gap,
    spread,
    labelRow,
    tempoPx,
    styles,
    notation,
    font,
    report,
  ])

  useEffect(() => {
    const element = host.current
    if (!element || engraving.status !== 'ready') return
    return markRanges(element, score, ranges)
  }, [engraving, score, ranges])

  useEffect(() => {
    const element = host.current
    if (!element || engraving.status !== 'ready') return
    return markHidden(element, score, { shown: hiddenShown, answers: answersHidden })
  }, [engraving, score, hiddenShown, answersHidden])

  const selectedStaff = selected?.staff
  const selectedMore = useSameWhileEqual(selected?.more)
  const selectedFrom = selected?.from
  const selectedTo = selected?.to
  const selectedKey = selected?.midi
  const selectedGrace = selected?.grace === true
  const selectedHeld = useSameWhileEqual(selected?.held)
  const selectedMark = selected?.marks?.join(' ')
  useEffect(() => {
    const element = host.current
    if (!element || engraving.status !== 'ready' || selectedMark === undefined) return
    const marked = selectedMark
      .split(' ')
      .flatMap((id) => (id ? [...element.querySelectorAll(`[id="${id}"], [id^="${id}_"]`)] : []))
    for (const each of marked) each.classList.add('note-chosen')
    return () => {
      for (const each of marked) each.classList.remove('note-chosen')
    }
  }, [engraving, selectedMark])
  useEffect(() => {
    const element = host.current
    if (
      !element ||
      selectedMark !== undefined ||
      engraving.status !== 'ready' ||
      selectedFrom === undefined ||
      selectedTo === undefined
    )
      return
    const keys =
      selectedKey === undefined
        ? null
        : new Set(
            (engraving.layout.heads ?? [])
              .filter((head) => head.midi === selectedKey)
              .map((head) => head.id),
          )
    const tied = new Set(
      (engraving.layout.heads ?? [])
        .filter(
          (head) =>
            head.staff === selectedStaff &&
            selectedHeld?.some(
              ({ midi, from, to }) => head.midi === midi && head.tick >= from && head.tick < to,
            ),
        )
        .map((head) => head.id),
    )
    const marked = chosenParts(
      element,
      {
        staves: selectedStaff === undefined ? undefined : [selectedStaff, ...(selectedMore ?? [])],
        from: selectedFrom,
        to: selectedTo,
      },
      keys,
      { grace: selectedGrace, tied },
    )
    for (const each of marked) each.classList.add('note-chosen')
    return () => {
      for (const each of marked) each.classList.remove('note-chosen')
    }
  }, [
    engraving,
    selectedStaff,
    selectedMore,
    selectedFrom,
    selectedTo,
    selectedKey,
    selectedGrace,
    selectedHeld,
    selectedMark,
  ])

  const layout = useTemposApart(sheet, host, engraving.status === 'ready' ? engraving.layout : null)
  useDrawnHeight(engraving.status === 'ready' ? engraving.layout.height : undefined)

  const size =
    engraving.status === 'ready'
      ? {
          width: engraving.layout.width,
          height: engraving.layout.height,
          '--drawn-width': `${engraving.layout.width}px`,
        }
      : { height: scoreHeight(score, drawn, gap) * scale, width: waitingWidth ?? fill }
  return (
    <div ref={sheet} {...OWN_TIP_HOOK.on()} className="relative isolate" style={size}>
      {layout ? (
        <>
          {marks ? <ScoreMarks marks={marks(layout)} /> : null}
          {playhead ? <Playhead layout={layout} {...playhead} /> : null}
          {children?.(layout)}
        </>
      ) : null}
      {layout || engraving.status === 'error' ? settled : null}
      <div
        ref={host}
        {...SLOT_HOOK.on('score')}
        data-muted={muted}
        aria-hidden
        style={text}
        className="pointer-events-none relative cursor-default"
      />
      {engraving.status === 'ready' ? <CrispLines host={host} drawn={engraving} /> : null}
      {engraving.status === 'loading' ? (
        <div className="absolute inset-x-0 top-0">
          <ScoreSkeleton
            systems={1}
            staves={drawn.length}
            height={scoreHeight(score, drawn, gap)}
            scale={scale}
            bars={bars}
          />
        </div>
      ) : null}
      {engraving.status === 'error' ? (
        <p className="absolute inset-0 flex items-center text-muted-foreground">
          {t('sheet.error')}
        </p>
      ) : null}
    </div>
  )
}
