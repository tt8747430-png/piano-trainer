import {
  PAGE,
  paginate,
  PANORAMA_STAFF_SPACE,
  PRINT_SCALE,
  useElementSize,
  type PhoneSheetView,
} from '@piano/ui/lib'
import { useSameWhileEqual } from '@piano/ui'
import {
  PageCanvas,
  endTextHeight,
  pageHeadRoom,
  PHONE_PAGE_INSET,
  PHONE_PAGE_MOST,
  ScorePaper,
  type TitlePlace,
  ScoreCredits,
} from '@piano/ui/music'
import type { SheetGestures } from '../model/gestures'
import type { SheetPlayhead } from '../model/use-heard-playhead'
import { useMemo, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  fullLayout,
  staffScale,
  usePrintedNames,
  useStaffNames,
  staffGapOf,
  sheetHeader,
  useSaidHeader,
  barAt,
  barsOf,
  type Draft,
  type Layer,
} from '@/entities/piece'
import {
  laidPages,
  systemLead,
  measureWidths,
  notate,
  type NamedCue,
  type StaffId,
} from '@piano/music/notation'
import type { Midi, Tick } from '@piano/music'
import { labelRow, scoreHeight, SPACE_PX, useStaffLabels } from '@piano/ui/score'
import { type SheetField, LayerNames, useLayerName } from '@/features/edit-score'
import { createSystemSheets, untimed, type SystemSheet } from '../model/system-sheets'
import { systemMusic, oneSystem } from '../model/system-music'
import type { EditPrinted } from '../model/printed'
import { lineOfBar } from '../model/next-line'
import { SYSTEM_GAP, systemGap } from '../model/system-gap'
import type { SheetMarks } from './MarkTargets'
import { EditSheetSystem } from './EditSheetSystem'
import { useHeadings } from './use-headings'
import { useSystemNames } from './use-system-names'
import { headerFacts, pageFrames, titledPage } from '../model/page-frames'

import { widthScale } from '../model/fit-scale'

const NO_STAVES: readonly StaffId[] = []
const TOUCH_SPACE = 12
const MOST_TOUCH_ZOOM = 3

type PageItem =
  | { readonly kind: 'title' }
  | { readonly kind: 'end'; readonly text: string }
  | { readonly kind: 'system'; readonly sheet: SystemSheet }

const itemKey = (item: PageItem) =>
  item.kind === 'system'
    ? `${item.sheet.system.section} ${item.sheet.system.system} ${item.sheet.system.start}`
    : item.kind

const JUSTIFY_FROM = 0.6

const justifiedPage = (fill: number): boolean => fill >= JUSTIFY_FROM

function blocksOf(page: readonly PageItem[]): PageItem[][] {
  const blocks: PageItem[][] = []
  let open: PageItem[] = []
  for (const item of page) {
    open.push(item)
    if (item.kind === 'system') {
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
  chordSymbols,
  lyrics = true,
  transposing = false,
  fingers = false,
  touchRoom = false,
  names = false,
  edit,
  hidden = NO_STAVES,
  cues,
  view = 'page',
  title: heading,
  covered,
  onDesk = true,
  field = null,
  marks,
  ...gestures
}: SheetGestures & {
  marks?: SheetMarks | undefined
  field?: SheetField | null
  covered?: { readonly right?: number; readonly bottom?: number } | undefined
  onDesk?: boolean
  draft: Draft
  caret: Tick | null
  playhead?: SheetPlayhead | null
  chordNote?: Midi | null
  grace?: boolean
  layer: Layer
  selection: { readonly from: Tick; readonly to: Tick } | null
  chordSymbols: boolean
  lyrics?: boolean
  transposing?: boolean
  fingers?: boolean
  touchRoom?: boolean
  names?: boolean
  edit: EditPrinted
  hidden?: readonly StaffId[]
  cues?: readonly NamedCue[] | undefined
  view?: PhoneSheetView
  title: (place: TitlePlace) => ReactNode
}) {
  const { t } = useTranslation(['editor', 'music'])
  const [sheetsOf] = useState(createSystemSheets)
  const across = view === 'panorama'
  const pages = view === 'page'
  const reflowed = view === 'reflow'
  const endText = draft.header?.endText
  const desk = useRef<HTMLElement>(null)
  const { width: deskWidth } = useElementSize(desk)
  const header = useSaidHeader(draft.header)
  const whole = useMemo(() => {
    const [all] = oneSystem(draft)
    return all
      ? notate(untimed(systemMusic(draft, all, lyrics, transposing)), { cues: cues ?? [] })
      : undefined
  }, [draft, lyrics, transposing, cues])
  const written = useSameWhileEqual(whole?.staves ?? NO_STAVES)
  const hiding = useSameWhileEqual(hidden)
  const drawn = useMemo(() => {
    const kept = written.filter((staff) => !hiding.includes(staff))
    return kept.length > 0 ? kept : written
  }, [written, hiding])
  const printed = usePrintedNames(useStaffNames(draft.staves))
  const labels = useStaffLabels(drawn, printed)
  const systemNames = useSystemNames(labels, draft.layouts.score?.staffNames)
  const layerName = useLayerName(draft.staves)
  const headings = useHeadings(draft)
  const gap = staffGapOf(draft.layouts.score, chordSymbols)
  const paper = deskWidth - PHONE_PAGE_INSET
  const fitted = reflowed
    ? widthScale(paper) * staffScale(draft.layouts.score)
    : PRINT_SCALE * staffScale(draft.layouts.score)
  const sized =
    reflowed && touchRoom
      ? fitted * Math.min(MOST_TOUCH_ZOOM, Math.max(1, TOUCH_SPACE / (fitted * SPACE_PX)))
      : fitted
  const leastZoom = touchRoom
    ? Math.min(MOST_TOUCH_ZOOM, TOUCH_SPACE / (sized * SPACE_PX))
    : undefined
  const widths = useMemo(
    () => (whole ? measureWidths({ ...whole, staves: drawn }, sized, chordSymbols, labels) : []),
    [whole, drawn, sized, chordSymbols, labels],
  )
  const lead = whole ? systemLead(whole) : 0
  const roomAcross = (reflowed ? paper : PAGE.width - 2 * PAGE.margin) / sized - lead
  const sheets = useMemo(
    () =>
      sheetsOf(
        draft,
        across
          ? { across: true }
          : reflowed
            ? { room: roomAcross, widths, most: PHONE_PAGE_MOST }
            : { room: roomAcross, widths },
        lyrics,
        transposing,
        cues,
      ),
    [sheetsOf, draft, across, reflowed, roomAcross, widths, lyrics, transposing, cues],
  )
  const chordRow =
    chordSymbols &&
    (field?.kind === 'chord' ||
      layer === 'chords' ||
      sheets.some((sheet) => sheet.music.chords.length > 0))
  const between = systemGap(draft.layouts.score)
  const caretBar = caret === null ? null : barAt(draft, caret).index
  const barsInAll = barsOf(draft).length
  const playBar = playhead ? barAt(draft, playhead.tick).index : null

  const lineAfter = ({ start, bars }: SystemSheet['system']) => {
    const to = start + bars.reduce((sum, placed) => sum + placed.bar.ticks, 0)
    const at = playhead?.after?.({ from: start, to }) ?? null
    return at === null ? null : lineOfBar(barAt(draft, at).index)
  }

  const drawSystem = (sheet: SystemSheet, scale?: number, print = false) => {
    const holdsCaret =
      caret !== null && sheet.system.bars.some((placed) => placed.index === caretBar)
    const playsHere =
      playhead !== null && sheet.system.bars.some((placed) => placed.index === playBar)
    return (
      <EditSheetSystem
        {...gestures}
        key={`${sheet.system.section} ${sheet.system.system} ${sheet.system.start}`}
        sheet={sheet}
        layer={layer}
        caret={holdsCaret ? caret - sheet.system.start : null}
        field={holdsCaret ? field : null}
        playhead={playsHere ? playhead : null}
        nextLine={playsHere ? () => lineAfter(sheet.system) : undefined}
        chordNote={chordNote}
        grace={grace}
        selection={selection}
        chordSymbols={chordSymbols}
        chordRow={chordRow}
        fingers={fingers}
        names={names}
        headings={headings}
        edit={edit}
        labels={sheet.system.bars[0]?.index === 0 ? systemNames.first : systemNames.later}
        barsInAll={barsInAll}
        staves={drawn}
        across={across}
        gap={across ? gap * PANORAMA_STAFF_SPACE : gap}
        marks={marks}
        {...(scale === undefined ? {} : { scale })}
        print={print}
      />
    )
  }

  if (reflowed)
    return (
      <LayerNames value={layerName}>
        <section
          ref={desk}
          aria-label={t('sheet.label')}
          className="h-full overflow-y-auto overscroll-contain focus-visible:-outline-offset-3"
        >
          <ScorePaper
            form="phone"
            label={t('music:sheet.page', { n: 1, of: 1 })}
            foot={draft.header?.copyright}
          >
            <div className="flex flex-col" style={{ gap: SYSTEM_GAP }}>
              {heading('phone')}
              {deskWidth > 0 ? sheets.map((sheet) => drawSystem(sheet, sized)) : null}
              {endText ? <ScoreCredits place="end" text={endText} /> : null}
            </div>
          </ScorePaper>
        </section>
      </LayerNames>
    )

  if (pages) {
    const scale = sized
    const lineHeight = (sheet: SystemSheet) =>
      labelRow(chordRow, scale, true) + (scoreHeight(sheet.score, drawn, gap) + between) * scale
    const items: PageItem[] = [
      { kind: 'title' },
      ...sheets.map((sheet) => ({ kind: 'system', sheet }) as const),
      ...(endText ? [{ kind: 'end', text: endText } as const] : []),
    ]
    const heightOf = (item: PageItem) =>
      item.kind === 'system'
        ? lineHeight(item.sheet)
        : item.kind === 'end'
          ? endTextHeight(item.text, PAGE.width - 2 * PAGE.margin) + between
          : pageHeadRoom(sheetHeader(draft, header)) + between
    const room = PAGE.height - 2 * PAGE.margin
    const dealt = paginate(
      items,
      heightOf,
      room,
      (item) => item.kind !== 'system',
      (item) => item.kind === 'system' && item.sheet.score.measures[0]?.frameBreak === true,
    )
    const laid = laidPages(dealt, draft.layouts.score?.pages)
    const opening = laid.findIndex((page) => page.items.length > 0)
    const facts = headerFacts(draft.title ?? '', sheetHeader(draft, header))
    return (
      <LayerNames value={layerName}>
        <PageCanvas column={PAGE.width} covered={covered} leastZoom={leastZoom}>
          <section aria-label={t('sheet.label')} className="flex flex-col items-center gap-8 p-6">
            {laid.map((page, at) => {
              const titled = titledPage(page, at === opening)
              const shown = page.items.filter((item) => item.kind !== 'title' || titled)
              return (
                <ScorePaper
                  key={page.number}
                  number={page.number}
                  label={t('music:sheet.page', { n: page.number, of: laid.length })}
                  filled={
                    at < laid.length - 1 &&
                    justifiedPage(shown.reduce((sum, item) => sum + heightOf(item), 0) / room)
                  }
                  frames={pageFrames(page, titled, facts, [
                    draft.styles,
                    draft.layouts.score?.styles,
                  ])}
                  gap={between * scale}
                  dividers={{
                    sides: fullLayout(draft.layouts.score).systemDividers,
                    space: scale * SPACE_PX,
                    braced: drawn.length > 1,
                  }}
                  blocks={blocksOf(shown).map((block) => ({
                    key: block.map(itemKey).join(' '),
                    system: block.some((item) => item.kind === 'system'),
                    content: (
                      <div className="flex flex-col" style={{ gap: between * scale }}>
                        {block.map((item) =>
                          item.kind === 'title' ? (
                            <div
                              key="title"
                              className="pointer-events-none relative z-10 [&_button]:pointer-events-auto [&_input]:pointer-events-auto [&_span]:pointer-events-auto [&_textarea]:pointer-events-auto"
                            >
                              {heading('page')}
                            </div>
                          ) : item.kind === 'end' ? (
                            <ScoreCredits place="end" key="end" text={item.text} />
                          ) : (
                            drawSystem(item.sheet, scale, true)
                          ),
                        )}
                      </div>
                    ),
                  }))}
                />
              )
            })}
          </section>
        </PageCanvas>
      </LayerNames>
    )
  }

  if (!onDesk)
    return (
      <LayerNames value={layerName}>
        <section aria-label={t('sheet.label')} className="flex w-max flex-col">
          {sheets.map((sheet) => drawSystem(sheet, sized, true))}
        </section>
      </LayerNames>
    )

  return (
    <LayerNames value={layerName}>
      <PageCanvas covered={covered} leastZoom={leastZoom}>
        <section aria-label={t('sheet.label')}>
          <ScorePaper
            number={1}
            label={t('music:sheet.page', { n: 1, of: 1 })}
            filled={false}
            form="panorama"
            gap={between * sized}
            blocks={[
              {
                key: 'across',
                content: (
                  <div className="flex flex-col" style={{ gap: between * sized }}>
                    {sheets.map((sheet) => drawSystem(sheet, sized, true))}
                  </div>
                ),
              },
            ]}
          />
        </section>
      </PageCanvas>
    </LayerNames>
  )
}
