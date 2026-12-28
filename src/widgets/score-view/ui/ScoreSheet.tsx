import {
  pageRoom,
  paginate,
  PANORAMA_STAFF_SPACE,
  PRINT_SCALE,
  useElementSize,
} from '@piano/ui/lib'
import { useSameWhileEqual } from '@piano/ui'
import {
  endTextHeight,
  pageHeadRoom,
  PHONE_PAGE_INSET,
  PHONE_PAGE_MOST,
  ScorePaper,
  ScoreText,
  type PrintedPage,
} from '@piano/ui/music'
import { Fragment, useMemo, useRef, useState } from 'react'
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
  pageFormat,
} from '@/entities/piece'
import { laidPages, systemLead, measureWidths, notate, type StaffId } from '@piano/music/notation'
import {
  labelRow,
  scoreHeight,
  SPACE_PX,
  useStaffLabels,
  type ScorePlayhead,
} from '@piano/ui/score'
import { selectPractice, useSettings } from '@/entities/settings'
import {
  LayerNames,
  useEditorState,
  useLayerName,
  useScoreEditorContext,
} from '@/features/edit-score'
import { createSystemSheets, untimed, type SystemSheet } from '../model/system-sheets'
import { NOT_AT_CARET } from '../model/chosen'
import { printsWritten } from '../model/sheet-gestures'
import { systemEnd, systemMusic, oneSystem } from '../model/system-music'
import { useChosen } from '../model/use-chosen'
import { useHeardPlayhead } from '../model/use-heard-playhead'
import { lineOfBar } from '../model/next-line'
import { EditorHead } from './EditorHead'
import { systemGap } from '../model/system-gap'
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

const systemKey = ({ system }: SystemSheet) => `${system.section} ${system.system} ${system.start}`

const itemKey = (item: PageItem) => (item.kind === 'system' ? systemKey(item.sheet) : item.kind)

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
  covered,
}: {
  covered: { readonly right?: number; readonly bottom?: number } | undefined
}) {
  const { meta, heard, view: shown } = useScoreEditorContext()
  const { layout: view, chordSymbols, lyrics, fingers, hidden, cues, field } = shown
  const draft = useEditorState((state) => state.draft)
  const touchRoom = useEditorState((state) => state.addOnDrag)
  const names = useSettings((state) => selectPractice(state).namedNotes)
  const transposing = printsWritten(draft)
  const playhead = useHeardPlayhead(heard)
  const chosen = useChosen()
  const { layer, caret } = chosen
  const elsewhere = useMemo(
    () => ({ ...NOT_AT_CARET, layer, selection: chosen.selection, marks: chosen.marks }),
    [layer, chosen.selection, chosen.marks],
  )
  const [sheetsOf] = useState(createSystemSheets)
  const across = view === 'panorama'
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
  const page = pageFormat(draft.layouts.score)
  const room = pageRoom(page)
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
  const roomAcross = (reflowed ? paper : room.width) / sized - lead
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

  const holds = (sheet: SystemSheet | undefined) =>
    playhead !== null && sheet?.system.bars.some((placed) => placed.index === playBar) === true
  const playheadOn = ({ system }: SystemSheet): ScorePlayhead | undefined => {
    if (!playhead) return undefined
    const { start } = system
    const { tick, clock, after } = playhead
    return {
      tick: tick - start,
      clock: () => {
        const at = clock()
        return at === null ? null : at - start
      },
      playing: after !== null,
      nextLine: () => {
        const at = after?.({ from: start, to: systemEnd(system) }) ?? null
        return at === null ? null : lineOfBar(barAt(draft, at).index)
      },
    }
  }
  const drawSystem = (sheet: SystemSheet) => (
    <EditSheetSystem
      key={systemKey(sheet)}
      sheet={sheet}
      view={view}
      chosen={sheet.system.bars.some((placed) => placed.index === caretBar) ? chosen : elsewhere}
      playhead={holds(sheet) ? playheadOn(sheet) : undefined}
      draw={holds(sheets[sheets.indexOf(sheet) - 1]) ? 'now' : 'near'}
      scale={sized}
      gap={across ? gap * PANORAMA_STAFF_SPACE : gap}
      chordRow={chordRow}
      chordSymbols={chordSymbols}
      fingers={fingers}
      names={names}
      headings={headings}
      labels={sheet.system.bars[0]?.index === 0 ? systemNames.first : systemNames.later}
      staves={drawn}
      barsInAll={barsInAll}
    />
  )

  const closing = endText ? <ScoreText look="closing" text={endText} /> : null

  if (reflowed)
    return (
      <LayerNames value={layerName}>
        <ScorePaper form="phone" view={desk} foot={draft.header?.copyright}>
          <EditorHead place="phone" />
          {deskWidth > 0 ? sheets.map((sheet) => drawSystem(sheet)) : null}
          {closing}
        </ScorePaper>
      </LayerNames>
    )

  if (view === 'page') {
    const lineHeight = (sheet: SystemSheet) =>
      labelRow(chordRow, sized, true) + (scoreHeight(sheet.score, drawn, gap) + between) * sized
    const items: PageItem[] = [
      { kind: 'title' },
      ...sheets.map((sheet) => ({ kind: 'system', sheet }) as const),
      ...(endText ? [{ kind: 'end', text: endText } as const] : []),
    ]
    const heightOf = (item: PageItem) =>
      item.kind === 'system'
        ? lineHeight(item.sheet)
        : item.kind === 'end'
          ? endTextHeight(item.text, room.width) + between
          : pageHeadRoom(sheetHeader(draft, header)) + between
    const dealt = paginate(
      items,
      heightOf,
      room.height,
      (item) => item.kind !== 'system',
      (item) => item.kind === 'system' && item.sheet.score.measures[0]?.frameBreak === true,
    )
    const laid = laidPages(dealt, draft.layouts.score?.pages)
    const opening = laid.findIndex((page) => page.items.length > 0)
    const facts = headerFacts(draft.title ?? '', sheetHeader(draft, header))
    const printed = laid.map((dealtPage, at): PrintedPage => {
      const titled = titledPage(dealtPage, at === opening)
      const shown = dealtPage.items.filter((item) => item.kind !== 'title' || titled)
      return {
        number: dealtPage.number,
        filled:
          at < laid.length - 1 &&
          justifiedPage(shown.reduce((sum, item) => sum + heightOf(item), 0) / room.height),
        frames: pageFrames(dealtPage, titled, facts, [draft.styles, draft.layouts.score?.styles]),
        blocks: blocksOf(shown).map((block) => ({
          key: block.map(itemKey).join(' '),
          system: block.some((item) => item.kind === 'system'),
          content: (
            <div className="flex flex-col" style={{ gap: between * sized }}>
              {block.map((item) =>
                item.kind === 'title' ? (
                  <div
                    key="title"
                    className="pointer-events-none relative z-raised [&_span]:pointer-events-auto"
                  >
                    <EditorHead place="page" />
                  </div>
                ) : item.kind === 'end' ? (
                  <Fragment key="end">{closing}</Fragment>
                ) : (
                  drawSystem(item.sheet)
                ),
              )}
            </div>
          ),
        })),
      }
    })
    return (
      <LayerNames value={layerName}>
        <ScorePaper
          form="pages"
          page={page}
          pages={printed}
          gap={between * sized}
          dividers={{
            sides: fullLayout(draft.layouts.score).systemDividers,
            space: sized * SPACE_PX,
            braced: drawn.length > 1,
          }}
          covered={covered}
          leastZoom={leastZoom}
        />
      </LayerNames>
    )
  }

  return (
    <LayerNames value={layerName}>
      <ScorePaper form="panorama" title={meta.title} covered={covered} leastZoom={leastZoom}>
        <div className="flex flex-col" style={{ gap: between * sized }}>
          {sheets.map((sheet) => drawSystem(sheet))}
        </div>
      </ScorePaper>
    </LayerNames>
  )
}
