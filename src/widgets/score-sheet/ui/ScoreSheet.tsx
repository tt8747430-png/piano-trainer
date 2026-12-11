import { useCallback, useMemo, useRef, useState, type ReactNode, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { fullLayout, staffScale, usePrintedNames, useStaffNames } from '@/entities/piece'
import { barAt, barsOf, type Draft, type Layer, type NoteLayer } from '@/features/score-editor'
import {
  PAGE,
  paginate,
  PHONE_UPRIGHT,
  PRINT_SCALE,
  useElementSize,
  useMediaQuery,
  type SheetView,
} from '@/shared/lib'
import {
  PageCanvas,
  pageHeadRoom,
  PHONE_PAGE_INSET,
  PHONE_PAGE_MOST,
  PhoneScorePage,
  SheetPage,
  useSameWhileEqual,
  type TitlePlace,
} from '@/shared/ui'
import { lineLead, measureWidths, notate, type StaffId } from '@/shared/lib/notation'
import type { Midi, Tick } from '@/shared/lib/music'
import { labelRow, scoreHeight, useStaffLabels, versesOf } from '@/shared/ui/score'
import type { SheetField } from '../model/field-place'
import { lineFit, PANORAMA_SIZE } from '../model/line-fit'
import { createLineSheets, untimed, type LineSheet } from '../model/line-sheets'
import { lineMusic, oneLine } from '../model/line-music'
import type { EditPrinted } from '../model/printed'
import { LayerNames, useLayerName } from '../model/use-layer-name'
import type { SheetMarks } from './MarkTargets'
import { SheetLine } from './SheetLine'
import { useHeadings } from './use-headings'

const NO_STAVES: readonly StaffId[] = []
const LINE_GAP = 16
const FULL_WIDTH = 760
const LEAST_SCALE = 0.62
const HEIGHT_CHANGE = 0.02

type PageItem = { readonly kind: 'title' } | { readonly kind: 'line'; readonly sheet: LineSheet }

const itemKey = (item: PageItem) =>
  item.kind === 'title'
    ? 'title'
    : `${item.sheet.line.section} ${item.sheet.line.line} ${item.sheet.line.start}`

function blocksOf(page: readonly PageItem[]): PageItem[][] {
  const blocks: PageItem[][] = []
  let open: PageItem[] = []
  for (const item of page) {
    open.push(item)
    if (item.kind === 'line') {
      blocks.push(open)
      open = []
    }
  }
  if (open.length > 0) blocks.push(open)
  return blocks
}

export function ScoreSheet({
  draft,
  caret,
  playhead = null,
  chordNote = null,
  grace = false,
  layer,
  selection,
  onPlace,
  onReach,
  onDeselect,
  placesOf,
  tapsOf,
  chordNames,
  lyrics = true,
  fingers = false,
  edit,
  hidden = NO_STAVES,
  view = 'page',
  title: heading,
  room,
  covered,
  onWrite,
  onDrag,
  onLengthen,
  onSpace,
  onChordMove,
  onSyllableMove,
  onClefMove,
  onEndingStretch,
  onSectionMove,
  onCopyTo,
  field = null,
  fieldAnchor,
  onField,
  marks,
}: {
  marks?: SheetMarks | undefined
  field?: SheetField | null
  fieldAnchor?: Ref<HTMLDivElement> | undefined
  onField?: ((field: SheetField, tick: Tick, layer: Layer) => void) | undefined
  room?: number | undefined
  covered?: { readonly right?: number; readonly bottom?: number } | undefined
  onWrite?: (tick: Tick, layer: Layer, key: Midi) => void
  onDrag?: (steps: number, joins: boolean) => void
  onLengthen?: (steps: number, joins: boolean) => void
  onSpace?: (spaces: number, joins: boolean) => void
  onChordMove?: (from: Tick, to: Tick, joins: boolean) => boolean
  onSyllableMove?: (verse: number, from: Tick, to: Tick, joins: boolean) => boolean
  onClefMove?: (staff: StaffId, from: number, to: number, joins: boolean) => boolean
  onEndingStretch?: (bar: number, to: number, joins: boolean) => boolean
  onSectionMove?: (section: number, to: number, joins: boolean) => boolean
  onCopyTo?: (tick: Tick, layer: NoteLayer) => void
  draft: Draft
  caret: Tick | null
  playhead?: { readonly tick: Tick; readonly clock: () => Tick | null } | null
  chordNote?: Midi | null
  grace?: boolean
  layer: Layer
  selection: { readonly from: Tick; readonly to: Tick } | null
  onPlace: (tick: Tick, layer: Layer, extend: boolean, key?: Midi, grace?: boolean) => void
  onReach: (tick: Tick) => void
  onDeselect: () => void
  placesOf: (layer: Layer) => readonly Tick[]
  tapsOf: (layer: Layer) => readonly Tick[]
  chordNames: boolean
  lyrics?: boolean
  fingers?: boolean
  edit: EditPrinted
  hidden?: readonly StaffId[]
  view?: SheetView
  title: (place: TitlePlace) => ReactNode
}) {
  const { t } = useTranslation(['editor', 'music'])
  const [sheetsOf] = useState(createLineSheets)
  const across = view === 'panorama'
  const pages = view === 'page'
  const upright = useMediaQuery(PHONE_UPRIGHT)
  const phonePage = pages && upright
  const desk = useRef<HTMLElement>(null)
  const { width: deskWidth } = useElementSize(desk)
  const whole = useMemo(() => {
    const [all] = oneLine(draft)
    return all ? notate(untimed(lineMusic(draft, all, lyrics))) : undefined
  }, [draft, lyrics])
  const written = useSameWhileEqual(whole?.staves ?? NO_STAVES)
  const hiding = useSameWhileEqual(hidden)
  const drawn = useMemo(() => {
    const kept = written.filter((staff) => !hiding.includes(staff))
    return kept.length > 0 ? kept : written
  }, [written, hiding])
  const staves = drawn.length > 0 ? drawn.length : 2
  const verses = whole ? versesOf(whole, drawn) : 0
  const printed = usePrintedNames(useStaffNames(draft.staves))
  const labels = useStaffLabels(drawn, printed, true)
  const layerName = useLayerName(draft.staves)
  const headings = useHeadings(draft)
  const [acrossHeight, setAcrossHeight] = useState<number>()
  const onAcross = useCallback(
    (height: number) =>
      setAcrossHeight((was) =>
        was !== undefined && Math.abs(height - was) <= was * HEIGHT_CHANGE ? was : height,
      ),
    [],
  )
  const gap = fullLayout(draft.layout).staffSpace
  const fit =
    across && room && room > 0
      ? lineFit({
          room,
          staves,
          chordNames,
          verses,
          natural: acrossHeight,
          gap,
        })
      : PANORAMA_SIZE
  const paper = deskWidth - PHONE_PAGE_INSET
  const sized = phonePage
    ? Math.min(1, Math.max(LEAST_SCALE, paper / FULL_WIDTH)) * staffScale(draft.layout)
    : PRINT_SCALE * staffScale(draft.layout)
  const widths = useMemo(
    () => (whole ? measureWidths({ ...whole, staves: drawn }, sized, chordNames, labels) : []),
    [whole, drawn, sized, chordNames, labels],
  )
  const lead = whole ? lineLead(whole) : 0
  const roomAcross = (phonePage ? paper : PAGE.width - 2 * PAGE.margin) / sized - lead
  const sheets = useMemo(
    () =>
      sheetsOf(
        draft,
        across
          ? { across: true }
          : phonePage
            ? { room: roomAcross, widths, most: PHONE_PAGE_MOST }
            : { room: roomAcross, widths },
        lyrics,
      ),
    [sheetsOf, draft, across, phonePage, roomAcross, widths, lyrics],
  )
  const caretBar = caret === null ? null : barAt(draft, caret).index
  const barsInAll = barsOf(draft).length
  const playBar = playhead ? barAt(draft, playhead.tick).index : null

  const line = (
    sheet: LineSheet,
    scale?: number,
    print = false,
    onEngraved?: (height: number) => void,
  ) => {
    const holdsCaret = caret !== null && sheet.line.bars.some((placed) => placed.index === caretBar)
    return (
      <SheetLine
        key={`${sheet.line.section} ${sheet.line.line} ${sheet.line.start}`}
        sheet={sheet}
        layer={layer}
        caret={holdsCaret ? caret - sheet.line.start : null}
        field={holdsCaret ? field : null}
        fieldAnchor={fieldAnchor}
        onField={onField}
        playhead={
          playhead && sheet.line.bars.some((placed) => placed.index === playBar) ? playhead : null
        }
        chordNote={chordNote}
        grace={grace}
        tapsOf={tapsOf}
        selection={selection}
        onPlace={onPlace}
        onReach={onReach}
        onDeselect={onDeselect}
        placesOf={placesOf}
        chordNames={chordNames}
        fingers={fingers}
        headings={headings}
        edit={edit}
        labels={sheet.line.bars[0]?.index === 0 ? labels : undefined}
        barsInAll={barsInAll}
        staves={drawn}
        justify={!across}
        onWrite={onWrite}
        onDrag={onDrag}
        onLengthen={onLengthen}
        onSpace={onSpace}
        onChordMove={onChordMove}
        onSyllableMove={onSyllableMove}
        onClefMove={onClefMove}
        onEndingStretch={onEndingStretch}
        onSectionMove={onSectionMove}
        onCopyTo={onCopyTo}
        gap={gap}
        marks={marks}
        {...(scale === undefined ? {} : { scale })}
        print={print}
        onEngraved={onEngraved}
      />
    )
  }

  if (phonePage)
    return (
      <LayerNames value={layerName}>
        <section
          ref={desk}
          aria-label={t('sheet.label')}
          className="h-full overflow-y-auto overscroll-contain"
        >
          <PhoneScorePage
            label={t('music:sheet.page', { n: 1, of: 1 })}
            foot={draft.header?.copyright}
          >
            <div className="flex flex-col" style={{ gap: LINE_GAP }}>
              {heading('phone')}
              {deskWidth > 0 ? sheets.map((sheet) => line(sheet, sized)) : null}
            </div>
          </PhoneScorePage>
        </section>
      </LayerNames>
    )

  if (pages) {
    const scale = sized
    const lineHeight = (sheet: LineSheet) =>
      labelRow(chordNames, scale, true) + (scoreHeight(sheet.score, drawn, gap) + LINE_GAP) * scale
    const items: PageItem[] = [
      { kind: 'title' },
      ...sheets.map((sheet) => ({ kind: 'line', sheet }) as const),
    ]
    const dealt = paginate(
      items,
      (item) =>
        item.kind === 'line' ? lineHeight(item.sheet) : pageHeadRoom(draft.header) + LINE_GAP,
      PAGE.height - 2 * PAGE.margin,
      (item) => item.kind !== 'line',
      (item) => item.kind === 'line' && item.sheet.score.measures[0]?.pageBreak === true,
    )
    return (
      <LayerNames value={layerName}>
        <PageCanvas column={PAGE.width} covered={covered}>
          <section aria-label={t('sheet.label')} className="flex flex-col items-center gap-8 p-6">
            {dealt.map((page, index) => (
              <SheetPage
                key={index}
                number={index + 1}
                label={t('music:sheet.page', { n: index + 1, of: dealt.length })}
                filled={index < dealt.length - 1}
                foot={index === 0 ? draft.header?.copyright : undefined}
                gap={LINE_GAP * scale}
                blocks={blocksOf(page).map((block) => ({
                  key: block.map(itemKey).join(' '),
                  content: (
                    <div className="flex flex-col" style={{ gap: LINE_GAP * scale }}>
                      {block.map((item) =>
                        item.kind === 'title' ? (
                          <div key="title">{heading('page')}</div>
                        ) : (
                          line(item.sheet, scale, true)
                        ),
                      )}
                    </div>
                  ),
                }))}
              />
            ))}
          </section>
        </PageCanvas>
      </LayerNames>
    )
  }

  return (
    <LayerNames value={layerName}>
      <section
        aria-label={t('sheet.label')}
        className="flex flex-col [--line-edge:0.75rem] md:[--line-edge:2rem]"
      >
        {heading('across')}
        {sheets.map((sheet) => line(sheet, fit, false, onAcross))}
      </section>
    </LayerNames>
  )
}
