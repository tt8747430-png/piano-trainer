import { useSearch } from '@tanstack/react-router'
import { useState, type ReactNode, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { useRepertoire, type Piece } from '@/entities/piece'
import {
  selectPaletteFolded,
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import {
  EditActions,
  PHONE_ACTION,
  ScoreEditorContext,
  useCommentShortcuts,
  usePalettePanel,
  useScoreEditorContext,
  type EditorTarget,
  type EditSearch,
} from '@/features/edit-score'
import { SongExportSheet } from '@/features/files'
import { setPaletteFolded } from '@/features/preferences'
import { PlayerArea, SCORE_FOOT, SCORE_SCREEN, ScoreBar } from '@/widgets/player'
import { useKeyboardTop } from '@/shared/lib'
import { SheetLayoutKey, SheetLayoutTools } from '@/widgets/player-setup'
import {
  CommentDialog,
  CreditsForm,
  GoToBar,
  MapPitchesDialog,
  Palette,
  PropertiesPanel,
  PropertiesZone,
  RecordingBar,
  TakesPage,
  TransformScaleDialog,
  useStavesFollowDraft,
} from '@/widgets/score-panels'
import {
  CaretLine,
  EditorPrint,
  EditorSongChartView,
  FieldDocked,
  OpenField,
} from '@/widgets/score-view'
import { AREA_HOOK, Sheet, Toolbar } from '@piano/ui'
import { cn, LANDSCAPE_PHONE, LAPTOP, LARGE_TEXT, LOW_WINDOW, useMediaQuery } from '@piano/ui/lib'
import {
  CanvasHand,
  CanvasZoomHost,
  FollowPlayheadContext,
  ScoreCornerTools,
  SheetToolsContext,
  type CanvasZoom,
} from '@piano/ui/music'
import type { EditorDraft } from '../model/editor-draft'
import { useCommandShortcuts } from '../model/use-command-shortcuts'
import type { EditorOpening } from '../model/use-editor-address'
import { useEditorMusicView } from '../model/use-editor-music-view'
import { useOpenPanels } from '../model/use-open-panels'
import { useAnswerRecord } from '../model/use-record-take'
import { useScoreEditor } from '../model/use-score-editor'
import { useSheetCovered } from '../model/use-sheet-covered'
import { EditedSheet } from './EditedSheet'
import { EditorActions, EditorLead } from './EditorHeader'
import { EditorKeyboard } from './EditorKeyboard'
import { EditorLayouts } from './EditorLayouts'
import { EditorPlayerBar } from './EditorPlayerBar'
import { EditorRail } from './EditorRail'
import { EditorStatusBar } from './EditorStatusBar'
import { EditorToolbar } from './EditorToolbar'
import { UnsavedNotice } from './UnsavedNotice'

const PANEL_EDGE =
  'ml-[calc(-1*max(var(--gutter),env(safe-area-inset-left)))] pl-[env(safe-area-inset-left)]'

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
  const { layout = 'score' }: Partial<EditSearch> = useSearch({ strict: false })
  const rail = laptop && !done
  const panels = useOpenPanels()
  const { properties } = panels
  const propertiesAt = rail && properties.open ? properties.place : null
  const propertiesZone = (
    <PropertiesZone
      place={properties.place}
      onPlace={properties.setPlace}
      onOpen={properties.setOpen}
    />
  )
  const [exporting, setExporting] = useState(false)
  const [printing, setPrinting] = useState(false)
  const [zoom, setZoom] = useState<CanvasZoom | null>(null)
  const [hand, setHand] = useState(false)
  useCommandShortcuts(editor.actions.run, { zoom, hand: () => setHand((on) => !on) })
  const panel = usePalettePanel()
  const idle = editor.takes.stage === 'idle'
  const settings = useSettingsStoreApi()
  const folded = useSettings(selectPaletteFolded)
  const fold = (next: boolean) => setPaletteFolded(settings, next)
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  const [docked, setDocked] = useState<HTMLDivElement | null>(null)
  const typing = !panel && editor.view.field !== null
  const { sheet, foot, covered } = useSheetCovered(typing ? docked : null)
  const viewed = useEditorMusicView()
  const following = useSettings((state) => selectScoreView(state).followPlayhead)
  const chords = viewed.shown !== 'sheet'
  return (
    <>
      <CanvasZoomHost value={laptop && !done ? setZoom : null}>
        <div className={cn(SCORE_SCREEN, SCORE_FOOT)}>
          {done ? (
            <div {...AREA_HOOK.on('bar')} className="z-dock">
              <ScoreBar
                lead={<EditorLead />}
                middle={done}
                actions={<EditorActions phone={!laptop} />}
              />
              {laptop ? null : (
                <div className="-mx-gutter">
                  <PhoneEditBar place="row" />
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
                <PhoneEditBar place={sideways ? 'inBar' : 'row'} />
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
              <EditorStatusBar
                performance={viewed.performance}
                properties={properties}
                zoom={zoom}
                hand={hand}
                onHand={setHand}
              />
            ) : idle ? (
              <CaretLine />
            ) : null}
          </PlayerArea>
          <div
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
                panel={panels.rail.open}
                onPanel={panels.rail.setOpen}
                onNotations={() => panels.notations.setOpen(true)}
              />
            ) : panel && !chords ? (
              <aside
                className={cn('flex min-h-0 flex-col border-r border-border bg-card', PANEL_EDGE)}
              >
                <Palette place="side" open={!folded} onOpen={(open) => fold(!open)} />
              </aside>
            ) : null}
            {rail ? <Palette place="left" /> : null}
            {propertiesAt === 'left' ? propertiesZone : null}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              <div className="relative flex min-h-0 flex-1 flex-col">
                <SheetToolsContext
                  value={
                    laptop && !rail && editor.view.layout === 'page' ? <SheetLayoutTools /> : null
                  }
                >
                  <div className="min-h-0 flex-1">
                    <FollowPlayheadContext value={following}>
                      {viewed.shown !== 'sheet' ? (
                        <div
                          {...AREA_HOOK.on('sheet')}
                          className="h-full min-h-0 overflow-y-auto overscroll-contain"
                        >
                          <EditorSongChartView
                            view={viewed.shown}
                            performance={viewed.performance}
                          />
                        </div>
                      ) : (
                        <EditorLayouts performance={viewed.performance}>
                          <CanvasHand value={hand}>
                            <EditedSheet ref={sheet} covered={covered} onAnchor={setAnchor} />
                          </CanvasHand>
                        </EditorLayouts>
                      )}
                    </FollowPlayheadContext>
                  </div>
                </SheetToolsContext>
                {editor.view.layout === 'page' || !laptop || rail ? null : (
                  <ScoreCornerTools covered={{ bottom: covered }}>
                    <SheetLayoutTools />
                  </ScoreCornerTools>
                )}
                <OverTheSheet foot={foot} />
              </div>
              {propertiesAt === 'bottom' ? propertiesZone : null}
              {rail ? (
                <EditorKeyboard edge="inside" />
              ) : panel ? (
                <EditorKeyboard edge="right" />
              ) : null}
            </div>
            {propertiesAt === 'right' ? propertiesZone : null}
            {rail ? (
              <Palette
                place="right"
                open={panels.notations.open}
                onOpen={panels.notations.setOpen}
              />
            ) : null}
            {panel || typing || chords ? null : (
              <Palette
                place="foot"
                open={!folded}
                onOpen={(open) => fold(!open)}
                oneRow={sideways || largeText || lowWindow}
              />
            )}
            {typing ? <KeyboardAnchor ref={setDocked} /> : null}
          </div>
          {panel ? null : <EditorKeyboard stepAside={!typing && !folded} />}
        </div>
      </CanvasZoomHost>
      <FieldDocked value={typing}>
        <OpenField anchor={typing ? docked : anchor} />
      </FieldDocked>
      <TakesPage />
      <CreditsForm />
      <CommentDialog />
      {rail ? null : (
        <Sheet
          open={properties.open}
          onOpenChange={(open) => (open ? null : properties.setOpen(false))}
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

function OverTheSheet({ foot }: { foot: Ref<HTMLDivElement> }) {
  const { view, takes } = useScoreEditorContext()
  const close = () => view.setDialog(null)
  return (
    <div className="pointer-events-none absolute inset-0 z-bar">
      <GoToBar />
      {view.dialog === 'transformScale' ? <TransformScaleDialog onClose={close} /> : null}
      {view.dialog === 'mapPitches' ? <MapPitchesDialog onClose={close} /> : null}
      <div className="absolute inset-x-0 top-2 flex justify-center px-2">
        <div className="pointer-events-auto w-full max-w-md">
          <UnsavedNotice />
        </div>
      </div>
      <div ref={foot} className="absolute inset-x-0 bottom-0 flex justify-center px-1">
        {takes.stage === 'idle' ? null : (
          <div className="pointer-events-auto w-full min-w-0 pb-2 landscape-phone:pb-1">
            <RecordingBar />
          </div>
        )}
      </div>
    </div>
  )
}

const EDIT_BAR = {
  row: 'z-under-dock bg-card px-3 small-phone:px-0',
  inBar:
    'z-dock -mt-15 mr-[7.75rem] ml-auto w-[calc(100vw-28.75rem)] max-w-96 overflow-x-auto overscroll-x-contain scrollbar-none',
} as const

function PhoneEditBar({ place }: { place: keyof typeof EDIT_BAR }) {
  const { t } = useTranslation('editor')
  return (
    <Toolbar
      label={t('editActions')}
      className={cn('relative h-14 shrink-0 justify-between', EDIT_BAR[place])}
    >
      <EditActions />
      <SheetLayoutKey className={PHONE_ACTION} />
    </Toolbar>
  )
}
