import { Fragment, type PointerEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import {
  beatUnit,
  aroundTempo,
  tempoFlagsOf,
  tempoRange,
  type ChordLook,
  type TempoLook,
  type Meter,
  type TempoUnit,
} from '@piano/music'
import { MusicSign } from '../MusicSign'
import type { BarLabel } from './bar-labels'
import { useChordLift, useLabelSize } from './chord-lift'
import { clearAbove } from './clear-above'
import { useScoreLook } from './score-look'
import { staffGapMiddle } from './layout'
import { spaceOf } from './selection'
import {
  CHORD_ROW_REF,
  chordRef,
  LABEL,
  labelRef,
  moveOf,
  ROW,
  SYMBOL,
  type MoveTarget,
} from '@piano/music/notation'
import { capoLine, capoRoom, LABEL_INSET_PX } from './label-row'
import type { ScoreLayout } from './layout'
import { rowChords, type RowChord } from './row-chords'
import { RowSymbol } from './RowSymbol'
import { KeyDiagram } from '../KeyDiagram'
import { DIAGRAM_GAP, DIAGRAM_ROOM, diagramsAbove } from './chord-diagrams'
import { usePageText, useTextScale } from '../page-text'

type PrintedPart =
  | { readonly kind: 'section'; readonly section: number; readonly name: string }
  | { readonly kind: 'tempo'; readonly tempo: number }

export type PrintLabel = (part: PrintedPart, content: ReactNode) => ReactNode

const plain: PrintLabel = (_part, content) => <span aria-hidden>{content}</span>

function partsOf(
  label: BarLabel,
  {
    headings,
    meter,
    tempoUnit,
    tempoText,
    tempoTo,
    look,
    hiddenShown,
    print,
  }: {
    headings: readonly string[]
    meter: Meter
    tempoUnit: TempoUnit | undefined
    tempoText: string | undefined
    tempoTo: number | undefined
    look: TempoLook
    hiddenShown: boolean
    print: PrintLabel
  },
): { readonly key: string; readonly node: ReactNode }[] {
  const { section, tempo } = label
  const name = section === undefined ? '' : (headings[section] ?? '')
  const unit = tempoUnit ?? beatUnit(meter)
  const { before, after } = aroundTempo(tempoFlagsOf(look))
  return [
    ...(section === undefined || name === ''
      ? []
      : [
          {
            key: 'section',
            node: <b>{print({ kind: 'section', section, name }, name)}</b>,
          },
        ]),
    ...(tempo === undefined || (look === 'hidden' && !hiddenShown)
      ? []
      : [
          {
            key: 'tempo',
            node: print(
              { kind: 'tempo', tempo },
              <span
                className={cn(
                  'font-(family-name:--tempo-font) text-[calc(1em*var(--tempo-scale,1))]',
                  look === 'hidden' && 'text-muted-foreground opacity-60',
                )}
              >
                {look === 'words' && tempoText ? (
                  <b>{tempoText}</b>
                ) : (
                  <>
                    {tempoText ? <b>{tempoText} </b> : null}
                    {before}
                    <MusicSign sign={{ note: unit }} /> = {tempoRange(tempo, tempoTo, unit, meter)}
                    {after}
                  </>
                )}
              </span>,
            ),
          },
        ]),
  ]
}

const NUMBER_LIFT = 1.5
const NUMBER_SPACES = 1.8
const LEAST_NUMBER_PX = 9
const NUMBER_CLEARANCE = 0.5
const DIGIT_EMS = 0.55
const FRAMED_EMS = 1.4

const CapoSymbol = ({ symbol, look }: { symbol: string; look?: ChordLook | undefined }) => (
  <i data-slot="capo-chord" className="[font-synthesis-style:none]">
    <RowSymbol symbol={symbol} look={look} />
  </i>
)

export function LabelRow({
  layout,
  labels,
  headings,
  chords,
  meter,
  tempoUnit,
  tempoText,
  tempoTo,
  row,
  size = 1,
  diagrams = false,
  printed = plain,
  bars,
  from = 0,
  onGrab,
}: {
  layout: ScoreLayout
  labels: readonly BarLabel[]
  headings: readonly string[]
  chords: readonly RowChord[]
  meter: Meter
  tempoUnit?: TempoUnit | undefined
  tempoText?: string | undefined
  tempoTo?: number | undefined
  row: number
  size?: number
  diagrams?: boolean
  printed?: PrintLabel
  bars?: readonly number[]
  from?: number
  onGrab?: ((target: MoveTarget, event: PointerEvent<HTMLSpanElement>) => void) | undefined
}) {
  const barOf = (index: number) => bars?.[index] ?? index
  const last = layout.measures.at(-1)
  const end = last ? last.x + last.width : layout.width
  const text = usePageText()
  const { moves, tempo: look, barNumbers, chordPlace, hiddenMarks, answers } = useScoreLook()
  const { frame } = barNumbers
  const hiddenShown = hiddenMarks === 'shown'
  const answersHidden = answers === 'hidden'
  const shown = rowChords(layout, chords, size * useTextScale('chords'), hiddenShown)
  const middle = chordPlace === 'between' ? staffGapMiddle(layout) : null
  const space = spaceOf(layout)
  const half = space / 2
  const staffTop = layout.staffTop
  const tempoChanges = layout.barMarks?.filter((mark) => mark.kind === 'tempo') ?? []
  const underTempo = {
    ...layout,
    barMarks: layout.barMarks?.filter((mark) => mark.kind !== 'tempo'),
  }
  const numberPx = Math.max(LEAST_NUMBER_PX, NUMBER_SPACES * space)
  const timeAt = layout.signs?.find((sign) => sign.kind === 'time' && sign.measure === 0)?.left
  const diagramRoom = diagrams ? DIAGRAM_ROOM : 0
  const stacked = chords.some(({ capo }) => capo && capo.place !== 'only')
  const chordRow = middle === null ? row - diagramRoom - (stacked ? capoRoom(size) : 0) : row
  const chordLift = useChordLift(layout, {
    row: chordRow,
    size,
    labelled: labels.length > 0 || headings.length > 0,
  })
  const chordsTop = middle === null ? shown.map(({ size: px }) => chordLift(px) + px) : []
  const labelSize = useLabelSize(size, chordRow - Math.max(0, ...chordsTop))
  const tallest = Math.max(0, ...shown.map(({ size: px }) => px))
  const drawn = diagrams
    ? diagramsAbove(
        shown.map(({ startTick, x }) => ({
          symbol: chords.find((chord) => chord.startTick === startTick)?.symbol ?? '',
          left: x,
          startTick,
        })),
        layout.width,
      )
    : []
  const said = layout.measures.map((measure, index) => {
    const label = labels[index]
    const parts = label
      ? partsOf(label, {
          headings,
          meter,
          tempoUnit,
          tempoText,
          tempoTo,
          look,
          hiddenShown,
          print: printed,
        })
      : []
    return { measure, parts }
  })
  return (
    <div
      data-slot="line-labels"
      className="absolute inset-x-0 bottom-full"
      style={{ ...text, height: row }}
    >
      {labels.map((label, index) => {
        const measure = layout.measures[index]
        if (label.number === undefined || !measure) return null
        const ref = labelRef({}, barOf(index))
        const moved = moveOf(moves, ref, LABEL)
        const tall = numberPx * (frame === 'none' ? 1 : FRAMED_EMS)
        const wide = Math.max(tall, String(label.number).length * DIGIT_EMS * numberPx)
        const under = clearAbove(
          underTempo,
          { left: measure.x, right: measure.x + wide, height: tall },
          staffTop - NUMBER_LIFT * space,
          NUMBER_CLEARANCE * space,
        )
        return (
          <span
            key={`number-${index}`}
            aria-hidden
            data-slot="bar-number"
            onPointerDown={onGrab ? (event) => onGrab({ ref, part: LABEL }, event) : undefined}
            className={cn(
              'absolute font-score leading-none text-ground-ink italic',
              frame !== 'none' &&
                'grid -translate-x-[0.25em] place-items-center border border-current px-[0.25em] py-[0.12em]',
              frame === 'circle' && 'aspect-square rounded-full',
            )}
            style={{
              left: measure.x,
              bottom: -under,
              fontSize: numberPx,
              ...(moved ? { translate: `${moved.x * half}px ${-moved.y * half}px` } : {}),
            }}
          >
            {label.number}
          </span>
        )
      })}
      {said.map(({ measure, parts }, index) => {
        if (parts.length === 0) return null
        const next = said.find((other, at) => at > index && other.parts.length > 0)
        const left = index === 0 ? (timeAt ?? measure.x) : measure.x + LABEL_INSET_PX
        const until = Math.min(
          next?.measure.x ?? end,
          ...tempoChanges.flatMap((change) => (change.left > left ? [change.left] : [])),
        )
        const label = labels[index]
        const ref = label ? labelRef(label, barOf(index)) : undefined
        const moved = ref ? moveOf(moves, ref, LABEL) : undefined
        return (
          <span
            key={index}
            data-slot="bar-label"
            onPointerDown={
              onGrab && ref ? (event) => onGrab({ ref, part: LABEL }, event) : undefined
            }
            className="absolute top-0 overflow-x-clip text-ellipsis whitespace-nowrap font-score text-xs text-ground-ink has-focus-visible:overflow-visible"
            style={{
              left,
              maxWidth: Math.max(0, until - left - LABEL_INSET_PX),
              fontSize: labelSize,
              ...(moved ? { translate: `${moved.x * half}px ${-moved.y * half}px` } : {}),
            }}
          >
            {parts.map(({ key, node }, at) => (
              <Fragment key={key}>
                {at > 0 ? ' ' : null}
                {node}
              </Fragment>
            ))}
          </span>
        )
      })}
      {shown.map(({ symbol, look, detail, capo, x, size: px, startTick }, at) => {
        const own = moveOf(moves, chordRef(from + startTick), SYMBOL)
        const x1 = (own?.x ?? 0) * half
        const diagram = drawn.find(({ of }) => of.startTick === startTick)
        const over = capo?.place === 'above' ? capoLine(px) : 0
        const under = capo?.place === 'below' ? capoLine(px) : 0
        const y1 = -((moveOf(moves, CHORD_ROW_REF, ROW)?.y ?? 0) + (own?.y ?? 0)) * half
        return (
          <span
            key={at}
            aria-hidden
            data-slot="chord-symbol"
            className={cn(
              'absolute font-[family-name:var(--chords-font,var(--font-score))] leading-none font-semibold whitespace-nowrap',
              look === 'hidden' && 'opacity-35',
              look === 'answer' && answersHidden && (hiddenShown ? 'opacity-35' : 'invisible'),
            )}
            style={{
              left: x,
              ...(middle === null
                ? { bottom: chordLift(px) + under }
                : { top: row + middle + (diagramRoom + over - under - px) / 2 }),
              fontSize: px,
              ...(x1 !== 0 || y1 !== 0 ? { translate: `${x1}px ${y1}px` } : {}),
            }}
          >
            {diagram ? (
              <span
                className="absolute"
                style={{
                  left: diagram.left - x,
                  bottom: tallest + over + DIAGRAM_GAP,
                  width: diagram.width,
                  height: diagram.height,
                }}
              >
                <KeyDiagram keys={diagram.keys} ring={diagram.bass ?? undefined} onPaper />
              </span>
            ) : null}
            {capo?.place === 'only' ? (
              <CapoSymbol symbol={capo.symbol} look={look} />
            ) : (
              <RowSymbol symbol={symbol} look={look} />
            )}
            {capo && capo.place !== 'only' ? (
              <span className="absolute left-0" style={{ bottom: over - under }}>
                <CapoSymbol symbol={capo.symbol} look={look} />
              </span>
            ) : null}
            {detail ? (
              <span className="ml-1 font-sans text-[0.7em] font-normal text-muted-foreground">
                {detail}
              </span>
            ) : null}
          </span>
        )
      })}
    </div>
  )
}
