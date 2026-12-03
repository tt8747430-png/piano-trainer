import { useSearch } from '@tanstack/react-router'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import {
  selectEditing,
  selectPaletteFolded,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { useRepertoire, type Piece } from '@/entities/piece'
import { setPaletteFolded } from '@/features/set-preference'
import {
  cn,
  LANDSCAPE_PHONE,
  LAPTOP,
  useElementSize,
  useHiddenWhileReading,
  useKeyboardHeight,
  useKeyboardTop,
  useMediaQuery,
  useSetSearch,
} from '@/shared/lib'
import {
  CanvasZoomHost,
  ResizeGrip,
  SheetPill,
  SheetToolsContext,
  type CanvasZoom,
} from '@/shared/ui'
import { PlayerArea, SCORE_FOOT, SCORE_SCREEN, ScoreBar } from '@/widgets/practice-player'
import { SheetLayoutTools } from '@/widgets/score-view-menu'
import { ScoreEditorContext, useScoreEditorContext } from '../model/editor-context'
import type { EditorTarget } from '../model/editor-target'
import { useEditorShortcutList } from '../model/use-editor-shortcut-list'
import { usePalettePanel } from '../model/use-palette-panel'
import { useScoreEditor } from '../model/use-score-editor'
import { useAnswerRecord } from '../model/use-record-take'
import { SongExportSheet } from '@/features/song-files'
import { CaretLine } from './CaretLine'
import { CreditsForm } from './CreditsForm'
import { EditorBand } from './EditorBand'
import { EditorRail, PANEL_WIDTH } from './EditorRail'
import type { EditSearch, EditorPanel as RailPlace } from '../model/edit-search'
import { EditorPrint } from './EditorPrint'
import { EditorToolbar } from './EditorToolbar'
import { EditorGear, type EditorDraft } from './EditorGear'
import { GoToBar } from './GoToBar'
import { SelectionActions } from './SelectionActions'
import { EditorActions, EditorLead, EditorMode } from './EditorHeader'
import { EditorKeyboard } from './EditorKeyboard'
import { EditorPanel, PaletteSheet } from './EditorPalette'
import { EditorSheet } from './EditorSheet'
import { FieldDocked } from './field-docked'
import { OpenField } from './OpenField'
import { RecordingBar } from './RecordingBar'
import { TakesPage } from './TakesPage'
import { UnsavedNotice } from './UnsavedNotice'

/** The keys' height as their top edge is dragged (EditorLaptop's 96–260, 150 at first). */
const KEYS_LEAST = 96
const KEYS_MOST = 260
const KEYS_HEIGHT = 150

/** What the sheet keeps between its music and what floats over it, in CSS px. */
const GAP = 8
/** How far the slim bar stands over the phone's keyboard (`SheetField`'s docked offset). */
const DOCKED_GAP = 6

/**
 * The panel reaches the screen's left edge past its gutter, under the bar's hairline as the rows meet,
 * its tools kept clear of the safe area (the notch of a phone on its side).
 */
const PANEL_EDGE =
  'ml-[calc(-1*max(var(--gutter),env(safe-area-inset-left)))] pl-[env(safe-area-inset-left)]'
/** Docked at the right (Note input's Palette side): the screen's right edge, the sheet in the first column. */
const PANEL_EDGE_RIGHT =
  'col-start-2 row-start-1 mr-[calc(-1*max(var(--gutter),env(safe-area-inset-right)))] pr-[env(safe-area-inset-right)]'

/**
 * The score editor (ADR 0096, 0114, R31-E), laid out as Flat's, one screen that never scrolls as a
 * whole: the bar (Close, Done, Play, Undo, Redo and the gear), then the work. From 48rem across (a
 * laptop, a tablet, a phone on its side) the palette is a panel at the sheet's side; on a phone held
 * upright it docks under the sheet, over the keys (R34), the sheet ending above it, and the layout
 * is chosen in the gear's View, the sheet's foot left to the music; a field typed in (a chord symbol,
 * the lyrics, the fingering) takes its place, slim, over the phone's own keyboard. The keys dock under all of it, or under the bar, as the
 * keyboard settings say. What is done to the notes chosen floats over the sheet's foot, stepping
 * aside while the music is read; while a take records, its strip stands there.
 */
export function ScoreEditor({
  target,
  bar,
  credits = false,
  draft,
  done,
}: {
  target: EditorTarget
  bar?: number | undefined
  /** Opened on the gear's Title and credits (the song page's pencil). */
  credits?: boolean | undefined
  /** An editor's draft of a song's original (ADR 0116): its state and acts, in the gear. */
  draft?: EditorDraft
  /** Done in its own place (a lesson's example's, back to its lesson). */
  done?: ReactNode
}) {
  const editor = useScoreEditor(target, bar, credits)
  // The learner's own song or version, saved as it is edited: what Export writes from the gear.
  const repertoire = useRepertoire()
  const own =
    target.kind === 'song' || target.kind === 'version' ? repertoire.piece(target.id) : undefined
  // The song the Player opens, its versions in the rail: the learner's own, or the app's song edited.
  const played = own ?? repertoire.piece(editor.meta.id)
  return (
    <ScoreEditorContext value={editor}>
      <EditorScreen draft={draft} done={done} own={own} played={played} />
    </ScoreEditorContext>
  )
}

/** The editor's screen over its context's draft (`ScoreEditor`). */
function EditorScreen({
  draft,
  done,
  own,
  played,
}: {
  draft?: EditorDraft | undefined
  done?: ReactNode
  own: Piece | undefined
  /** The song the Player opens: its versions. */
  played: Piece | undefined
}) {
  const { t } = useTranslation(['player', 'editor'])
  const editor = useScoreEditorContext()
  useEditorShortcutList()
  useAnswerRecord()
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const laptop = useMediaQuery(LAPTOP)
  const { panel: shownPanel }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  // The laptop's rail (R74): Notation open at first; Layout shows the page whole, toolbar and keys away.
  const railPanel: RailPlace = shownPanel ?? 'notation'
  const rail = laptop && !done
  const preview = rail && railPanel === 'layout'
  // The panes' sizes as their edges are dragged (R74, EditorLaptop's VGRIP and HGRIP).
  const [panelWidth, setPanelWidth] = useState(PANEL_WIDTH)
  const [keysHeight, setKeysHeight] = useState(KEYS_HEIGHT)
  const [exporting, setExporting] = useState(false)
  const [printing, setPrinting] = useState(false)
  // The page canvas's zoom, shown in the laptop's toolbar (R74, EditorLaptop's ZOOMG).
  const [zoom, setZoom] = useState<CanvasZoom | null>(null)
  const panel = usePalettePanel()
  const right = useSettings((state) => selectEditing(state).paletteSide) === 'right'
  const idle = editor.takes.stage === 'idle'
  const settings = useSettingsStoreApi()
  const folded = useSettings(selectPaletteFolded)
  const fold = (next: boolean) => setPaletteFolded(settings, next)
  // What floats over the sheet's foot (the palette on a phone, the selection's commands, a take's
  // strip), measured: the sheet has room to scroll past it.
  const sheet = useRef<HTMLDivElement>(null)
  const foot = useRef<HTMLDivElement>(null)
  const { height } = useElementSize(sheet)
  const { height: floated } = useElementSize(foot)
  // Where the field open over the sheet stands: the place the caret's line draws for it (ADR 0096);
  // on a phone, the slim bar over its own keyboard, in the palette's place.
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  const [docked, setDocked] = useState<HTMLDivElement | null>(null)
  const typing = !panel && editor.view.field !== null
  // While a field types over the phone's keyboard, the sheet's foot is covered by the keyboard and
  // the slim bar standing on it: measured, so the caret's line scrolls clear of both (ADR 0061).
  const keyboard = useKeyboardHeight()
  const [typedOver, setTypedOver] = useState(0)
  useLayoutEffect(() => {
    const box = sheet.current
    if (!typing || keyboard === 0 || !box || !docked) return setTypedOver(0)
    const bar = document.querySelector('[data-docked-field]')?.getBoundingClientRect().height ?? 0
    const barTop = docked.getBoundingClientRect().top - bar - DOCKED_GAP
    setTypedOver(Math.max(0, Math.round(box.getBoundingClientRect().bottom - barTop)))
  }, [typing, keyboard, docked])
  const below = Math.max(floated, typedOver)
  // The sheet never leaves the caret under what floats at its foot (or the phone's keyboard): its
  // staff scrolls into the room above it.
  useEffect(() => {
    const box = sheet.current
    const caret = box?.querySelector('[data-slot="caret"]')
    if (!box || !caret || below === 0) return
    const mark = caret.getBoundingClientRect()
    const view = box.getBoundingClientRect()
    const foot = view.bottom - below - GAP
    if (mark.bottom > foot) box.scrollTop += Math.min(mark.bottom - foot + GAP, mark.top - view.top)
  }, [below])
  // What floats at the foot steps aside while the music is read; a tap on the sheet brings it back.
  const floating = useHiddenWhileReading()
  // A take's strip, with its Stop, never steps aside.
  const footShown = floating.shown || !idle
  const music =
    editor.view.layout === 'page' ? (
      // Pages on their canvas (ADR 0096), edge to edge as Flat's: it moves and zooms them itself, the area never scrolls.
      <div
        ref={sheet}
        data-area="sheet"
        className="-mx-gutter h-full min-h-0 overflow-clip"
        {...floating.reading}
        onClickCapture={floating.show}
      >
        {/* Flat's page view: the canvas reaches the screen's edges, no frame round it. */}
        <EditorSheet onAnchor={setAnchor} covered={{ bottom: below + GAP }} />
      </div>
    ) : (
      <div
        ref={sheet}
        data-area="sheet"
        style={{ scrollPaddingBottom: below + GAP }}
        className="h-full min-h-0 overflow-y-auto overscroll-contain"
        {...floating.reading}
        onClickCapture={floating.show}
      >
        <EditorSheet room={onSide ? height : undefined} onAnchor={setAnchor} />
        {/* Room past the last line, so it scrolls clear of what floats over the sheet's foot. */}
        <div aria-hidden style={{ height: below + GAP }} />
      </div>
    )
  return (
    <>
      {/* The Player's frame (ADR 0115): its bar's two groups, the work and the keys in the Player's
          places, so the bar and the keys stand still as Practise · Edit switches. */}
      <CanvasZoomHost value={laptop && !done ? setZoom : null}>
        <div className={cn(SCORE_SCREEN, SCORE_FOOT)}>
          {laptop && !done ? (
            <div className="z-20 -mx-gutter">
              <EditorBand
                onExport={own ? () => setExporting(true) : undefined}
                onPrint={() => setPrinting(true)}
              />
              {preview ? null : (
                <EditorToolbar
                  zoom={zoom}
                  onExport={own ? () => setExporting(true) : undefined}
                  onPrint={() => setPrinting(true)}
                />
              )}
            </div>
          ) : (
            <ScoreBar
              lead={<EditorLead own={own !== undefined} said={draft?.status} />}
              middle={<EditorMode done={done} />}
              actions={<EditorActions />}
            />
          )}
          {/* Where the caret is, a screen reader's alone, in the Player's status line's place. */}
          <PlayerArea area="status">{idle ? <CaretLine /> : null}</PlayerArea>
          <div
            data-area="work"
            className={
              rail
                ? 'flex min-h-0 -mx-gutter'
                : panel
                  ? cn(
                      'grid min-h-0 gap-x-3',
                      right
                        ? 'grid-cols-[minmax(0,1fr)_20rem] landscape-phone:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_23.75rem]'
                        : 'grid-cols-[20rem_minmax(0,1fr)] landscape-phone:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[23.75rem_minmax(0,1fr)]',
                    )
                  : 'flex min-h-0 flex-col'
            }
          >
            {rail ? (
              <EditorRail
                piece={played}
                panel={railPanel}
                onPanel={(next) => setSearch({ panel: next === 'notation' ? undefined : next })}
                width={panelWidth}
                onWidth={setPanelWidth}
              />
            ) : panel ? (
              <aside
                data-side={right ? 'right' : 'left'}
                className={cn(
                  'flex min-h-0 flex-col border-hairline bg-card',
                  right ? cn('border-l', PANEL_EDGE_RIGHT) : cn('border-r', PANEL_EDGE),
                )}
              >
                <EditorPanel />
              </aside>
            ) : null}
            {/* Beside a docked panel the keys stand under the sheet alone, the panel running on to the
              screen's foot, as the EditorLaptop board draws them. */}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              {preview ? (
                <p className="shrink-0 pt-4 text-center text-sm font-semibold text-muted-foreground">
                  {t('rail.preview')}
                </p>
              ) : null}
              <div className="relative flex min-h-0 flex-1 flex-col">
                {/* The sheet's one pill at its foot, clear of what floats there (R34, Songscription's):
                the layout, and in Page view the canvas's zoom beside it; on a phone held upright
                the layout is the gear's View's, the zoom alone. */}
                <SheetToolsContext value={panel && !rail ? <SheetLayoutTools /> : null}>
                  <div className="min-h-0 flex-1">{music}</div>
                </SheetToolsContext>
                {editor.view.layout === 'page' || !panel || rail ? null : (
                  <SheetPill covered={{ bottom: below + GAP }}>
                    <SheetLayoutTools />
                  </SheetPill>
                )}
                {/* What floats over the music (ADR 0115): above it, only its own controls taking a touch. */}
                <div className="pointer-events-none absolute inset-0 z-30">
                  {/* Go to bar's card, hung under the sheet's head (⌘G). */}
                  <GoToBar />
                  {/* A change that could not be saved, said at the sheet's head. */}
                  <div className="absolute inset-x-0 top-2 flex justify-center px-2">
                    <div className="pointer-events-auto w-full max-w-md">
                      <UnsavedNotice />
                    </div>
                  </div>
                  <div
                    ref={foot}
                    data-hidden={footShown ? undefined : true}
                    inert={!footShown}
                    // The selection's commands, or a take's strip, at the sheet's foot (ADR 0115).
                    className="absolute inset-x-0 bottom-0 flex justify-center px-1 pb-2 transition-[opacity,translate] duration-200 ease-out data-hidden:translate-y-2 data-hidden:opacity-0 motion-reduce:transition-none landscape-phone:pb-1"
                  >
                    <div className="flex shrink-0 flex-col items-center gap-2">
                      <SelectionActions />
                      {idle ? null : (
                        <div className="pointer-events-auto">
                          <RecordingBar />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              {rail ? (
                preview ? null : (
                  <>
                    <ResizeGrip
                      orientation="horizontal"
                      label={t('editor:resize.keys')}
                      value={keysHeight}
                      min={KEYS_LEAST}
                      max={KEYS_MOST}
                      onChange={setKeysHeight}
                    />
                    <EditorKeyboard edge="inside" height={keysHeight} />
                  </>
                )
              ) : panel ? (
                <EditorKeyboard edge={right ? 'left' : 'right'} />
              ) : null}
            </div>
            {panel || typing ? null : (
              // The palette docked under the sheet, over the keys (R34, as the keys dock).
              <PaletteSheet folded={folded} onFold={fold} />
            )}
            {typing ? (
              // The field's slim bar stands over the phone's own keyboard, where the palette was.
              <KeyboardAnchor ref={setDocked} />
            ) : null}
          </div>
          {/* Under the unfolded palette the keys step aside, as Flat's (owner, 2026-11-15). */}
          {panel ? null : <EditorKeyboard stepAside={!typing && !folded} />}
        </div>
      </CanvasZoomHost>
      <FieldDocked value={typing}>
        <OpenField anchor={typing ? docked : anchor} />
      </FieldDocked>
      <TakesPage />
      <CreditsForm />
      <EditorGear
        draft={draft}
        own={own}
        onExport={() => setExporting(true)}
        onPrint={() => setPrinting(true)}
      />
      <SongExportSheet piece={exporting ? (own ?? null) : null} onOpenChange={setExporting} />
      {printing ? <EditorPrint onDone={() => setPrinting(false)} /> : null}
    </>
  )
}

/**
 * Where the phone's keyboard begins (round 26): the slim bar of a field typed in stands on it,
 * followed as iOS pans the screen under it; at the screen's foot while no keyboard is up.
 */
function KeyboardAnchor({ ref }: { ref: Ref<HTMLDivElement> }) {
  const top = useKeyboardTop()
  return (
    <div
      ref={ref}
      aria-hidden
      style={top === null ? { bottom: 0 } : { top }}
      className="pointer-events-none fixed inset-x-0 h-0"
    />
  )
}
