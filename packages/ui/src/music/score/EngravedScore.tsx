import { useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLabelPx } from './chord-lift'
import { useTranslation } from 'react-i18next'
import type { Midi, Tick, TimeSignature } from '@piano/music'
import type { NextSystem, Score, StaffId, StaffLabels } from '@piano/music/notation'
import { PageStyles, usePageText } from '../page-text'
import { useSameWhileEqual } from '../../use-same-while-equal'
import { CrispLines } from './CrispLines'
import { drawnStaves } from './drawn-staves'
import type { ScoreLayout } from './layout'
import { Playhead, type ScorePlayhead } from './Playhead'
import { ScoreMarks } from './ScoreMarks'
import type { ScoreMark } from './selection'
import { scoreHeight } from './size'
import { ScoreSkeleton, type SkeletonBars } from './ScoreSkeleton'
import { drawScore } from './verovio/draw'
import { chosenParts } from './verovio/svg-chosen'
import { markRanges } from './verovio/svg-range'
import { NoteRangesShown } from './note-ranges'
import { AnswersHidden, HiddenMarksShown, markHidden } from './hidden-marks'
import { MusicFontShown, NotationStyleShown } from './notation-style'
import { TranslatedVerses } from './score-shown'
import './score.css'
import { SLOT_HOOK } from '../../lib/dom-hooks'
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
  uncrowded,
  gap,
  labelRow,
  labelSize = 1,
  bars,
  marks,
  playhead,
  children,
}: {
  marks?: ((layout: ScoreLayout) => readonly ScoreMark[]) | undefined
  playhead?: ScorePlayhead | undefined
  gap?: number | undefined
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
  uncrowded?: boolean | undefined
  selected?:
    | {
        readonly staff?: StaffId
        readonly more?: readonly StaffId[]
        readonly from: Tick
        readonly to: Tick
        readonly midi?: Midi | undefined
        readonly grace?: boolean | undefined
        readonly marks?: readonly string[] | undefined
      }
    | undefined
  children?: (layout: ScoreLayout) => ReactNode
}) {
  const { t } = useTranslation('music')
  const report = useReportError()
  const host = useRef<HTMLDivElement>(null)
  const [engraving, setEngraving] = useState<Engraving>({ status: 'loading' })
  const beforeCount = timeBefore?.count
  const beforeUnit = timeBefore?.unit
  const nextSystem = useSameWhileEqual<NextSystem | undefined>(
    next ? { key: next.key, time: next.time, clefs: next.clefs } : undefined,
  )
  const shownLabels = useSameWhileEqual(labels)
  const drawn = useSameWhileEqual(drawnStaves(score, staff, staves))
  const styles = useSameWhileEqual(useContext(PageStyles))
  const ranges = useContext(NoteRangesShown)
  const hiddenShown = useContext(HiddenMarksShown)
  const answersHidden = useContext(AnswersHidden)
  const notationStyle = useSameWhileEqual(useContext(NotationStyleShown))
  const text = usePageText()
  const spell = useContext(NoteSpelling)
  const font = useContext(MusicFontShown)
  const tempoPx = useLabelPx(labelSize)
  const translated = useContext(TranslatedVerses)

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
        uncrowded,
        gap,
        tempo: labelRow === undefined ? undefined : { line: labelRow - tempoPx, size: tempoPx },
        styles,
        font,
        style: notationStyle,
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
    uncrowded,
    gap,
    labelRow,
    tempoPx,
    styles,
    notationStyle,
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
  const selectedMark = selected?.marks?.join(' ')
  useEffect(() => {
    const element = host.current
    if (!element || engraving.status !== 'ready' || selectedMark === undefined) return
    const marked = selectedMark
      .split(' ')
      .flatMap((id) => (id ? [...element.querySelectorAll(`[id="${id}"]`)] : []))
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
    const marked = chosenParts(
      element,
      {
        staves: selectedStaff === undefined ? undefined : [selectedStaff, ...(selectedMore ?? [])],
        from: selectedFrom,
        to: selectedTo,
      },
      keys,
      selectedGrace,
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
    selectedMark,
  ])

  const size =
    engraving.status === 'ready'
      ? { width: engraving.layout.width, height: engraving.layout.height }
      : { height: scoreHeight(score, drawn, gap) * scale, width: fill }
  return (
    <div className="relative isolate" style={size}>
      <div
        ref={host}
        {...SLOT_HOOK.on('score')}
        data-muted={muted}
        data-translated={translated.length > 0 ? translated.join(' ') : undefined}
        aria-hidden
        style={text}
        className="pointer-events-none relative z-10 cursor-default"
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
      {engraving.status === 'ready' ? (
        <>
          {marks ? <ScoreMarks marks={marks(engraving.layout)} /> : null}
          {playhead ? <Playhead layout={engraving.layout} {...playhead} /> : null}
          {children?.(engraving.layout)}
        </>
      ) : null}
    </div>
  )
}
