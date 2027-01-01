import { useTranslation } from 'react-i18next'
import { pageRoom, PANORAMA_STAFF_SPACE, PRINT_SCALE, useElementSize } from '@piano/ui/lib'
import { useSameWhileEqual } from '@piano/ui'
import { PHONE_PAGE_INSET, PHONE_PAGE_MOST, ScorePaper, ScoreText } from '@piano/ui/music'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  fullLayout,
  staffScale,
  pianoNameOf,
  usePrintedNames,
  useStaffNames,
  staffGapOf,
  stretchLastPast,
  sheetHeader,
  useSaidHeader,
  barAt,
  barsOf,
  pageFormat,
} from '@/entities/piece'
import {
  systemLead,
  measureWidths,
  namedStaves,
  noteSpreads,
  notate,
  type StaffId,
} from '@piano/music/notation'
import {
  labelRow,
  scoreHeight,
  SPACE_PX,
  useStaffLabels,
  type ScorePlayhead,
} from '@piano/ui/score'
import { selectPractice, useSettings } from '@/entities/settings'
import { useNoteSize } from '@/features/preferences'
import {
  LayerNames,
  useEditorState,
  useLayerName,
  useScoreEditorContext,
} from '@/features/edit-score'
import { createSystemSheets, untimed, type SystemSheet } from '../model/system-sheets'
import { aroundChords, listsChords } from '../model/around-chords'
import { NOT_AT_CARET } from '../model/chosen'
import { printsWritten } from '../model/sheet-gestures'
import { systemEnd, systemMusic, systemsOf, oneSystem } from '../model/system-music'
import { useChosen } from '../model/use-chosen'
import { useEditorPlayhead } from '../model/use-editor-playhead'
import { lineOfBar } from '../model/next-line'
import { EditorHead } from './EditorHead'
import { EditSheetSystem } from './EditSheetSystem'
import { useHeadings } from './use-headings'
import { useSystemNames } from './use-system-names'
import { AskedPageShown } from './AskedPageShown'
import { SheetPages } from './SheetPages'
import { widthScale } from '../model/fit-scale'

const NO_STAVES: readonly StaffId[] = []
const TOUCH_SPACE = 12
const MOST_TOUCH_ZOOM = 3

const systemKey = ({ system }: SystemSheet) => `${system.section} ${system.system} ${system.start}`

export function ScoreSheet({
  covered,
}: {
  covered: { readonly right?: number; readonly bottom?: number } | undefined
}) {
  const { meta, view: shown } = useScoreEditorContext()
  const { layout: view, chordSymbols, lyrics, fingers, hidden, cues, field, onPage } = shown
  const draft = useEditorState((state) => state.draft)
  const touchRoom = useEditorState((state) => state.addOnDrag)
  const names = useSettings((state) => selectPractice(state).namedNotes)
  const transposing = printsWritten(draft)
  const playhead = useEditorPlayhead()
  const chosen = useChosen()
  const { layer, caret } = chosen
  const elsewhere = useMemo(
    () => ({ ...NOT_AT_CARET, layer, selection: chosen.selection, marks: chosen.marks }),
    [layer, chosen.selection, chosen.marks],
  )
  const heldElsewhere = useMemo(
    () => ({ ...elsewhere, held: chosen.held }),
    [elsewhere, chosen.held],
  )
  const chosenOn = ({ system }: SystemSheet) => {
    if (system.bars.some((placed) => placed.index === caretBar)) return chosen
    return chosen.held.some(({ from, to }) => from < systemEnd(system) && to > system.start)
      ? heldElsewhere
      : elsewhere
  }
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
  const [pianoName] = useStaffNames([{ name: pianoNameOf(draft) }])
  const labels = useStaffLabels(whole ? namedStaves(whole, drawn) : drawn, printed, pianoName)
  const systemNames = useSystemNames(labels, draft.layouts.score?.staffNames)
  const layerName = useLayerName(draft.staves)
  const { t } = useTranslation('editor')
  const headings = useHeadings(draft, t('section.kind'))
  const paper = deskWidth - PHONE_PAGE_INSET
  const noteSize = useNoteSize()
  const fitted = reflowed
    ? (widthScale(paper) * staffScale(draft.layouts.score) * noteSize.size) / 100
    : PRINT_SCALE * staffScale(draft.layouts.score)
  const sized =
    reflowed && touchRoom
      ? fitted * Math.min(MOST_TOUCH_ZOOM, Math.max(1, TOUCH_SPACE / (fitted * SPACE_PX)))
      : fitted
  const leastZoom = touchRoom
    ? Math.min(MOST_TOUCH_ZOOM, TOUCH_SPACE / (sized * SPACE_PX))
    : undefined
  const { noteSpacing } = fullLayout(draft.layouts.score)
  const spreads = useMemo(
    () => (whole ? noteSpreads(whole.measures, noteSpacing) : []),
    [whole, noteSpacing],
  )
  const drawnSpreads = view === 'page' ? spreads : undefined
  const pageScale = PRINT_SCALE * staffScale(draft.layouts.score)
  const onPages = aroundChords(draft.layouts.score, pageScale, {
    chordSymbols,
    staves: drawn.length,
  })
  const around = aroundChords(draft.layouts.score, pageScale, {
    chordSymbols,
    staves: drawn.length,
    onPages: view === 'page',
  })
  const gap = staffGapOf(draft.layouts.score, chordSymbols) + around.gap
  const widths = useMemo(
    () =>
      whole
        ? measureWidths(
            { ...whole, staves: drawn },
            sized,
            chordSymbols,
            labels,
            drawnSpreads,
            around.leastChord,
          )
        : [],
    [whole, drawn, sized, chordSymbols, labels, drawnSpreads, around.leastChord],
  )
  const lead = whole ? systemLead(whole) : 0
  const { barsPerSystem: perSystem } = fullLayout(draft.layouts.score)
  const roomAcross =
    (reflowed ? paper : pageRoom(pageFormat(draft.layouts.score)).width) / sized - lead
  const sheets = useMemo(
    () =>
      sheetsOf(
        draft,
        across
          ? { across: true }
          : reflowed
            ? { room: roomAcross, widths, most: PHONE_PAGE_MOST }
            : { room: roomAcross, widths, perSystem },
        lyrics,
        transposing,
        cues,
      ),
    [sheetsOf, draft, across, reflowed, roomAcross, widths, perSystem, lyrics, transposing, cues],
  )
  useEffect(() => {
    onPage(() => {
      if (!whole) return []
      const scale = PRINT_SCALE * staffScale(draft.layouts.score)
      const lines = systemsOf(draft, {
        room: pageRoom(pageFormat(draft.layouts.score)).width / scale - systemLead(whole),
        widths: measureWidths(
          { ...whole, staves: drawn },
          scale,
          chordSymbols,
          labels,
          spreads,
          onPages.leastChord,
        ),
        perSystem,
      })
      return lines.flatMap(({ bars }) => bars[0]?.index ?? [])
    })
  }, [onPage, whole, draft, drawn, chordSymbols, labels, perSystem, spreads, onPages.leastChord])
  const chordRow =
    chordSymbols &&
    (field?.kind === 'chord' ||
      layer === 'chords' ||
      sheets.some((sheet) => sheet.music.chords.length > 0))
  const caretBar = caret === null ? null : barAt(draft, caret).index
  const barsInAll = barsOf(draft).length
  const playBar = playhead ? barAt(draft, playhead.tick).index : null

  const holds = (sheet: SystemSheet | undefined) =>
    playhead !== null && sheet?.system.bars.some((placed) => placed.index === playBar) === true
  const playheadOn = ({ system }: SystemSheet): ScorePlayhead | undefined => {
    if (!playhead) return undefined
    const { start } = system
    const { tick, clock, after, recording } = playhead
    return {
      tick: tick - start,
      clock: () => {
        const at = clock()
        return at === null ? null : at - start
      },
      playing: after !== null,
      recording,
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
      chosen={chosenOn(sheet)}
      playhead={holds(sheet) ? playheadOn(sheet) : undefined}
      draw={holds(sheets[sheets.indexOf(sheet) - 1]) ? 'now' : 'near'}
      scale={sized}
      gap={across ? gap * PANORAMA_STAFF_SPACE : gap}
      spread={drawnSpreads?.[sheet.system.bars[0]?.index ?? 0]}
      stretchLastPast={stretchLastPast(draft.layouts.score)}
      chordRow={chordRow}
      around={around}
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
        <ScorePaper form="phone" view={desk} foot={draft.header?.copyright} pinched={noteSize}>
          <EditorHead place="phone" />
          {deskWidth > 0 ? sheets.map((sheet) => drawSystem(sheet)) : null}
          {closing}
        </ScorePaper>
      </LayerNames>
    )

  if (view === 'page') {
    return (
      <LayerNames value={layerName}>
        <SheetPages
          systems={sheets}
          keyOf={systemKey}
          height={(sheet) => scoreHeight(sheet.score, drawn, gap) * sized}
          row={labelRow(chordRow, sized, true, around.inRow)}
          scale={sized}
          braced={drawn.length > 1}
          title={meta.title}
          header={sheetHeader(draft, header)}
          layout={draft.layouts.score}
          chordSymbols={chordSymbols}
          head={
            <div className="pointer-events-none relative z-raised [&_span]:pointer-events-auto">
              <EditorHead place="page" listed={listsChords(draft.layouts.score, chordSymbols)} />
            </div>
          }
          desk={{ covered, leastZoom, after: <AskedPageShown /> }}
        >
          {drawSystem}
        </SheetPages>
      </LayerNames>
    )
  }

  return (
    <LayerNames value={layerName}>
      <ScorePaper form="panorama" title={meta.title} covered={covered} leastZoom={leastZoom}>
        {sheets.map((sheet) => drawSystem(sheet))}
      </ScorePaper>
    </LayerNames>
  )
}
