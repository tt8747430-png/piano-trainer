import { Tabs } from '@base-ui/react/tabs'
import {
  CanvasHand,
  type CanvasZoom,
  CanvasZoomHost,
  FollowPlayheadContext,
  ScoreCornerTools,
  SheetToolsContext,
} from '@piano/ui/music'
import { SlidersHorizontal } from 'lucide-react'
import { useRouter, useSearch } from '@tanstack/react-router'
import { useStore } from 'zustand'
import { selectPropertiesPlace } from '@/entities/views'
import { use, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import {
  selectPaletteFolded,
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { useRepertoire, type Piece } from '@/entities/piece'
import { setPaletteFolded } from '@/features/preferences'
import {
  cn,
  LANDSCAPE_PHONE,
  LARGE_TEXT,
  LOW_WINDOW,
  LAPTOP,
  ROOMY,
  TWO_PANELS,
  SLOT_HOOK,
  useMediaQuery,
  useRootSize,
  useElementSize,
} from '@piano/ui/lib'
import { useEdgeScroll, useKeyboardHeight, useKeyboardTop, useSetSearch } from '@/shared/lib'
import {
  AREA_HOOK,
  PanelMemoryContext,
  Sheet,
  TabPanel,
  Toolbar,
  ToolSeparator,
  Button,
  useFocusKept,
} from '@piano/ui'
import { PlayerArea, SCORE_FOOT, SCORE_SCREEN, ScoreBar } from '@/widgets/player'
import { SheetLayoutKey, SheetLayoutTools } from '@/widgets/player-setup'
import {
  ScoreEditorContext,
  useScoreEditorContext,
  type EditorTarget,
  usePalettePanel,
  useCommentShortcuts,
  type EditSearch,
  type EditorPanel as RailPlace,
  EditActions,
  PHONE_ACTION,
  DOCKED_FIELD_HOOK,
} from '@/features/edit-score'
import {
  useStavesFollowDraft,
  PointerTools,
  CommentDialog,
  CreditsForm,
  GridMenu,
  GoToBar,
  MapPitchesDialog,
  TransformScaleDialog,
  Palette,
  PropertiesPanel,
  PropertiesZone,
  RecordingBar,
  TakesPage,
} from '@/widgets/score-panels'
import { useFingerTaps } from '@/shared/lib/finger-taps'
import { useEditorMusicView } from '../model/use-editor-music-view'
import { useCommandShortcuts } from '../model/use-command-shortcuts'
import type { EditorOpening } from '../model/use-editor-address'
import { useScoreEditor } from '../model/use-score-editor'
import { useAnswerRecord } from '../model/use-record-take'
import { SongExportSheet } from '@/features/files'
import {
  CaretLine,
  CaretClock,
  EditorPrint,
  EditorSongChartView,
  EditorSheet,
  LassoLayer,
  FieldDocked,
  OpenField,
} from '@/widgets/score-view'
import { EditorPlayerBar } from './EditorPlayerBar'
import { EditorLayouts } from './EditorLayouts'
import { EditorRail } from './EditorRail'
import { EditorToolbar, ZoomKeys } from './EditorToolbar'
import type { EditorDraft } from '../model/editor-draft'
import { EditorActions, EditorLead } from './EditorHeader'
import { EditorKeyboard } from './EditorKeyboard'
import { UnsavedNotice } from './UnsavedNotice'

const GAP = 8
const DOCKED_GAP = 6

const PANEL_EDGE =
  'ml-[calc(-1*max(var(--gutter),env(safe-area-inset-left)))] pl-[env(safe-area-inset-left)]'

const STATUS_ROOM = { block: '--over-screen-footer' }

const EDIT_BAR = {
  row: 'z-under-dock bg-card px-3 small-phone:px-0',
  inBar:
    'z-dock -mt-15 mr-[7.75rem] ml-auto w-[calc(100vw-28.75rem)] max-w-96 overflow-x-auto overscroll-x-contain scrollbar-none',
} as const

function PhoneEditBar({ className }: { className: string }) {
  const { t } = useTranslation('editor')
  return (
    <Toolbar
      label={t('editActions')}
      className={cn('relative h-14 shrink-0 justify-between', className)}
    >
      <EditActions />
      <SheetLayoutKey className={PHONE_ACTION} />
    </Toolbar>
  )
}

export function ScoreEditor({
  target,
  opening,
  draft,
  done,
}: {
  target: EditorTarget
  opening?: EditorOpening
  draft?: EditorDraft
  done?: ReactNode
}) {
  const editor = useScoreEditor(target, opening)
  const repertoire = useRepertoire()
  const own =
    target.kind === 'song' || target.kind === 'version' ? repertoire.piece(target.id) : undefined
  const played = own ?? repertoire.piece(editor.meta.id)
  return (
    <ScoreEditorContext value={editor}>
      <EditorScreen draft={draft} done={done} own={own} played={played} />
    </ScoreEditorContext>
  )
}

function EditorScreen({
  draft,
  done,
  own,
  played,
}: {
  draft?: EditorDraft | undefined
  done?: ReactNode
  own: Piece | undefined
  played: Piece | undefined
}) {
  const { t } = useTranslation(['player', 'editor'])
  const editor = useScoreEditorContext()
  useCommentShortcuts()
  useAnswerRecord()
  useStavesFollowDraft()
  const laptop = useMediaQuery(LAPTOP)
  const sideways = useMediaQuery(LANDSCAPE_PHONE)
  const largeText = useMediaQuery(LARGE_TEXT)
  const lowWindow = useMediaQuery(LOW_WINDOW)
  const roomy = useMediaQuery(ROOMY)
  const twoPanels = useMediaQuery(TWO_PANELS)
  const {
    panel: shownPanel,
    properties,
    layout = 'score',
  }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  const railPanel: RailPlace = shownPanel ?? 'none'
  const rail = laptop && !done
  const { hidden, hide } = use(PanelMemoryContext)
  const [notationsOpen, setNotationsOpen] = useState(
    (roomy || (twoPanels && !shownPanel)) && !hidden.includes('notation-signs'),
  )
  const openNotations = (open: boolean) => {
    setNotationsOpen(open)
    hide(['notation-signs'], !open)
    if (open) hide(['notations'], false)
    if (open && !roomy) setSearch({ panel: undefined })
  }
  const { views } = useRouter().options.context
  const place = useStore(views, selectPropertiesPlace)
  const propertiesButton = useRef<HTMLButtonElement>(null)
  useFocusKept(properties ? place : null, () => propertiesButton.current)
  const propertiesZone = properties ? (
    <PropertiesZone
      place={place}
      onPlace={(next) => views.setState({ propertiesPlace: next })}
      onOpen={(open) => setSearch({ properties: open || undefined })}
    />
  ) : null
  const [exporting, setExporting] = useState(false)
  const [statusBar, setStatusBar] = useState<HTMLDivElement | null>(null)
  useRootSize(statusBar, STATUS_ROOM)
  const [printing, setPrinting] = useState(false)
  const [zoom, setZoom] = useState<CanvasZoom | null>(null)
  const [hand, setHand] = useState(false)
  useCommandShortcuts(editor.actions.run, { zoom, hand: () => setHand((on) => !on) })
  const panel = usePalettePanel()
  const idle = editor.takes.stage === 'idle'
  const settings = useSettingsStoreApi()
  const folded = useSettings(selectPaletteFolded)
  const fold = (next: boolean) => setPaletteFolded(settings, next)
  const sheet = useRef<HTMLDivElement>(null)
  const foot = useRef<HTMLDivElement>(null)
  useEdgeScroll(sheet, editor.view.layout)
  useFingerTaps(sheet, (fingers) => {
    if (idle) editor.actions.dispatch({ type: fingers === 2 ? 'undo' : 'redo' })
  })
  const { height: floated } = useElementSize(foot)
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  const [docked, setDocked] = useState<HTMLDivElement | null>(null)
  const typing = !panel && editor.view.field !== null
  const keyboard = useKeyboardHeight()
  const [typedOver, setTypedOver] = useState(0)
  useLayoutEffect(() => {
    const box = sheet.current
    if (!typing || keyboard === 0 || !box || !docked) return setTypedOver(0)
    const bar = document.querySelector(DOCKED_FIELD_HOOK.any)?.getBoundingClientRect().height ?? 0
    const barTop = docked.getBoundingClientRect().top - bar - DOCKED_GAP
    setTypedOver(Math.max(0, Math.round(box.getBoundingClientRect().bottom - barTop)))
  }, [typing, keyboard, docked])
  const below = Math.max(floated, typedOver)
  useEffect(() => {
    const box = sheet.current
    const caret = box?.querySelector(SLOT_HOOK.is('caret'))
    if (!box || !caret || below === 0) return
    const mark = caret.getBoundingClientRect()
    const view = box.getBoundingClientRect()
    const foot = view.bottom - below - GAP
    if (mark.bottom > foot) box.scrollTop += Math.min(mark.bottom - foot + GAP, mark.top - view.top)
  }, [below])
  const viewed = useEditorMusicView()
  const following = useSettings((state) => selectScoreView(state).followPlayhead)
  const chords = viewed.shown !== 'sheet'
  const music =
    viewed.shown !== 'sheet' ? (
      <div {...AREA_HOOK.on('sheet')} className="h-full min-h-0 overflow-y-auto overscroll-contain">
        <EditorSongChartView view={viewed.shown} performance={viewed.performance} />
      </div>
    ) : editor.view.layout !== 'panorama' ? (
      <div
        ref={sheet}
        {...AREA_HOOK.on('sheet')}
        className="relative -mx-gutter h-full min-h-0 overflow-clip"
      >
        <EditorSheet onAnchor={setAnchor} covered={{ bottom: below + GAP }} />
        <LassoLayer />
      </div>
    ) : (
      <div className="relative h-full min-h-0">
        <div
          ref={sheet}
          {...AREA_HOOK.on('sheet')}
          style={{ scrollPaddingBottom: below + GAP }}
          className="h-full min-h-0 overflow-y-auto overscroll-contain"
        >
          <EditorSheet onAnchor={setAnchor} />
          <div aria-hidden style={{ height: below + GAP }} />
        </div>
        <LassoLayer />
      </div>
    )
  return (
    <>
      <CanvasZoomHost value={laptop && !done ? setZoom : null}>
        <Tabs.Root value="edit" className={cn(SCORE_SCREEN, SCORE_FOOT)}>
          {done ? (
            <div {...AREA_HOOK.on('bar')} className="z-dock">
              <ScoreBar
                lead={<EditorLead />}
                middle={done}
                actions={<EditorActions phone={!laptop} />}
              />
              {laptop ? null : (
                <div className="-mx-gutter">
                  <PhoneEditBar className={EDIT_BAR.row} />
                </div>
              )}
            </div>
          ) : (
            <div {...AREA_HOOK.on('bar')} className="z-dock">
              <EditorPlayerBar
                played={played}
                own={own !== undefined}
                draft={draft}
                onPrint={() => setPrinting(true)}
              />
              {!laptop ? (
                <PhoneEditBar className={EDIT_BAR[sideways ? 'inBar' : 'row']} />
              ) : chords ? (
                <Toolbar
                  label={t('editor:editActions')}
                  className="h-14 shrink-0 justify-end gap-2 bg-muted px-6 line-b"
                >
                  <EditActions />
                </Toolbar>
              ) : (
                <EditorToolbar
                  zoom={rail ? null : zoom}
                  onExport={played ? () => setExporting(true) : undefined}
                  onPrint={() => setPrinting(true)}
                  notes={!rail}
                />
              )}
            </div>
          )}
          <PlayerArea area="status">
            {rail ? (
              <div ref={setStatusBar}>
                <Toolbar
                  label={t('editor:statusBar')}
                  className="-mx-gutter h-12 gap-1 bg-card px-3 line-t"
                >
                  <GridMenu />
                  <ToolSeparator />
                  <div className="min-w-0 px-1">{idle ? <CaretLine shown /> : null}</div>
                  <Button
                    ref={propertiesButton}
                    tone="ghost"
                    icon={SlidersHorizontal}
                    title={t('editor:properties.ofSelection')}
                    pressed={properties === true}
                    onClick={() => setSearch({ properties: properties ? undefined : true })}
                    className="px-2.5"
                  >
                    {t('editor:properties.label')}
                  </Button>
                  <span className="flex-1" />
                  {idle ? (
                    <CaretClock performance={viewed.performance} pieceId={editor.meta.id} />
                  ) : null}
                  <ToolSeparator />
                  <PointerTools hand={hand} onHand={setHand} />
                  <SheetLayoutTools face="names" />
                  <ToolSeparator />
                  {zoom ? <ZoomKeys zoom={zoom} /> : null}
                </Toolbar>
              </div>
            ) : idle ? (
              <CaretLine />
            ) : null}
          </PlayerArea>
          <TabPanel
            value="edit"
            {...AREA_HOOK.on('work')}
            className={
              rail
                ? 'relative flex min-h-0 -mx-gutter'
                : panel && !chords
                  ? 'grid min-h-0 grid-cols-[20rem_minmax(0,1fr)] landscape-phone:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[23.75rem_minmax(0,1fr)]'
                  : 'flex min-h-0 flex-col'
            }
          >
            {rail ? (
              <EditorRail
                piece={played}
                panel={railPanel}
                onPanel={(next) => {
                  if (next !== 'none' && !roomy) setNotationsOpen(false)
                  setSearch({ panel: next === 'none' ? undefined : next })
                }}
                onNotations={() => openNotations(true)}
              />
            ) : panel && !chords ? (
              <aside
                className={cn('flex min-h-0 flex-col border-r border-border bg-card', PANEL_EDGE)}
              >
                <Palette place="side" open={!folded} onOpen={(open) => fold(!open)} />
              </aside>
            ) : null}
            {rail ? <Palette place="left" /> : null}
            {rail && place === 'left' ? propertiesZone : null}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              <div className="relative flex min-h-0 flex-1 flex-col">
                <SheetToolsContext
                  value={
                    laptop && !rail && editor.view.layout === 'page' ? <SheetLayoutTools /> : null
                  }
                >
                  <div className="min-h-0 flex-1">
                    <FollowPlayheadContext value={following}>
                      {chords ? (
                        music
                      ) : (
                        <EditorLayouts performance={viewed.performance}>
                          <CanvasHand value={hand}>{music}</CanvasHand>
                        </EditorLayouts>
                      )}
                    </FollowPlayheadContext>
                  </div>
                </SheetToolsContext>
                {editor.view.layout === 'page' || !laptop || rail ? null : (
                  <ScoreCornerTools covered={{ bottom: below + GAP }}>
                    <SheetLayoutTools />
                  </ScoreCornerTools>
                )}
                <div className="pointer-events-none absolute inset-0 z-bar">
                  <GoToBar />
                  {editor.view.dialog === 'transformScale' ? (
                    <TransformScaleDialog onClose={() => editor.view.setDialog(null)} />
                  ) : null}
                  {editor.view.dialog === 'mapPitches' ? (
                    <MapPitchesDialog onClose={() => editor.view.setDialog(null)} />
                  ) : null}
                  <div className="absolute inset-x-0 top-2 flex justify-center px-2">
                    <div className="pointer-events-auto w-full max-w-md">
                      <UnsavedNotice />
                    </div>
                  </div>
                  <div ref={foot} className="absolute inset-x-0 bottom-0 flex justify-center px-1">
                    {idle ? null : (
                      <div className="pointer-events-auto w-full min-w-0 pb-2 landscape-phone:pb-1">
                        <RecordingBar />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {rail && place === 'bottom' ? propertiesZone : null}
              {rail ? (
                <EditorKeyboard edge="inside" />
              ) : panel ? (
                <EditorKeyboard edge="right" />
              ) : null}
            </div>
            {rail && place === 'right' ? propertiesZone : null}
            {rail ? <Palette place="right" open={notationsOpen} onOpen={openNotations} /> : null}
            {panel || typing || chords ? null : (
              <Palette
                place="foot"
                open={!folded}
                onOpen={(open) => fold(!open)}
                oneRow={sideways || largeText || lowWindow}
              />
            )}
            {typing ? <KeyboardAnchor ref={setDocked} /> : null}
          </TabPanel>
          {panel ? null : <EditorKeyboard stepAside={!typing && !folded} />}
        </Tabs.Root>
      </CanvasZoomHost>
      <FieldDocked value={typing}>
        <OpenField anchor={typing ? docked : anchor} />
      </FieldDocked>
      <TakesPage />
      <CreditsForm />
      <CommentDialog />
      {rail ? null : (
        <Sheet
          open={properties === true}
          onOpenChange={(open) => {
            if (!open) setSearch({ properties: undefined })
          }}
          title={t('editor:properties.label')}
        >
          <PropertiesPanel />
        </Sheet>
      )}
      {draft?.versions}
      <SongExportSheet piece={exporting ? (played ?? null) : null} onOpenChange={setExporting} />
      {printing ? <EditorPrint layout={layout} onDone={() => setPrinting(false)} /> : null}
    </>
  )
}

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
