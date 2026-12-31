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
import { useKeyChooser } from '@/features/shortcuts-help'
import { PlayerArea, SCORE_FOOT, SCORE_SCREEN } from '@/widgets/player'
import { useKeyboardTop } from '@/shared/lib'
import { SheetLayoutKey } from '@/widgets/player-setup'
import {
  CommentDialog,
  CreditsForm,
  GoToBar,
  MapPitchesDialog,
  Palette,
  PropertiesPanel,
  PropertiesZone,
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
import { AREA_HOOK, ButtonPlaceContext, Sheet, Toolbar } from '@piano/ui'
import { cn, LANDSCAPE_PHONE, LAPTOP, LARGE_TEXT, LOW_WINDOW, useMediaQuery } from '@piano/ui/lib'
import { CanvasHand, CanvasZoomHost, FollowPlayheadContext, type CanvasZoom } from '@piano/ui/music'
import type { EditorDraft } from '../model/editor-draft'
import { useCommandShortcuts } from '../model/use-command-shortcuts'
import type { EditorOpening } from '../model/use-editor-address'
import { useEditorMusicView } from '../model/use-editor-music-view'
import { useOpenPanels, type OpenPanels } from '../model/use-open-panels'
import { useAnswerRecord } from '../model/use-record-take'
import { useScoreEditor } from '../model/use-score-editor'
import { useSheetCovered } from '../model/use-sheet-covered'
import { EditedSheet } from './EditedSheet'
import { EditorKeyboard } from './EditorKeyboard'
import { EditorLayouts } from './EditorLayouts'
import { useEditorSong } from '../model/use-editor-song'
import { EditorPlayerBar } from './EditorPlayerBar'
import { EditorRecordingBar } from './EditorRecordingBar'
import { EditorRail } from './EditorRail'
import { EditorStatusBar } from './EditorStatusBar'
import { EditorToolbar } from './EditorToolbar'
import { KeyChooser } from './KeyChooser'
import { UnsavedNotice } from './UnsavedNotice'

const KEY_CHOOSER = <KeyChooser />

const PANEL_EDGE =
  'ml-[calc(-1*max(var(--gutter),env(safe-area-inset-left)))] pl-[env(safe-area-inset-left)]'

export function ScoreEditor({
  target,
  opening,
  draft,
  bar,
}: {
  target: EditorTarget
  opening?: EditorOpening
  draft?: EditorDraft
  bar?: ((tools: ReactNode) => ReactNode) | undefined
}) {
  const panels = useOpenPanels()
  const settings = useSettingsStoreApi()
  const openNotations = () => {
    panels.notations.setOpen(true)
    setPaletteFolded(settings, false)
  }
  const editor = useScoreEditor(target, openNotations, opening)
  const repertoire = useRepertoire()
  const own =
    target.kind === 'song' || target.kind === 'version' ? repertoire.piece(target.id) : undefined
  const played = own ?? repertoire.piece(editor.meta.id)
  return (
    <ScoreEditorContext value={editor}>
      <EditorScreen draft={draft} bar={bar} own={own} played={played} panels={panels} />
    </ScoreEditorContext>
  )
}

function EditorScreen({
  draft,
  bar,
  own,
  played,
  panels,
}: {
  draft?: EditorDraft | undefined
  bar?: ((tools: ReactNode) => ReactNode) | undefined
  own: Piece | undefined
  played: Piece | undefined
  panels: OpenPanels
}) {
  const { t } = useTranslation(['player', 'editor'])
  const editor = useScoreEditorContext()
  useKeyChooser(KEY_CHOOSER)
  useCommentShortcuts()
  useAnswerRecord()
  useStavesFollowDraft()
  const laptop = useMediaQuery(LAPTOP)
  const sideways = useMediaQuery(LANDSCAPE_PHONE)
  const largeText = useMediaQuery(LARGE_TEXT)
  const lowWindow = useMediaQuery(LOW_WINDOW)
  const { layout = 'score' }: Partial<EditSearch> = useSearch({ strict: false })
  const { properties } = panels
  const propertiesAt = laptop && properties.open ? properties.place : null
  const propertiesZone = (
    <PropertiesZone
      place={properties.place}
      onPlace={properties.setPlace}
      onOpen={properties.setOpen}
    />
  )
  const [exporting, setExporting] = useState(false)
  const [printing, setPrinting] = useState(false)
  const song = useEditorSong({ played, draft, onPrint: () => setPrinting(true) })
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
  const { sheet, covered } = useSheetCovered(typing ? docked : null)
  const viewed = useEditorMusicView()
  const following = useSettings((state) => selectScoreView(state).followPlayhead)
  const chords = viewed.shown !== 'sheet'
  const barTools = sideways ? <PhoneEditBar place="inBar" /> : null
  return (
    <>
      <CanvasZoomHost value={laptop ? setZoom : null}>
        <div inert={editor.takes.open} className={cn(SCORE_SCREEN, SCORE_FOOT)}>
          <div {...AREA_HOOK.on('bar')} className="z-dock">
            {bar ? (
              bar(barTools)
            ) : (
              <EditorPlayerBar
                played={played}
                own={own !== undefined}
                draft={draft}
                song={song}
                tools={barTools}
              />
            )}
            {laptop ? (
              <EditorToolbar
                onExport={played ? () => setExporting(true) : undefined}
                onPrint={() => setPrinting(true)}
              />
            ) : sideways ? null : (
              <PhoneEditBar place="row" />
            )}
          </div>
          <PlayerArea area="status">
            {laptop ? (
              <EditorStatusBar
                sheet={!chords}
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
              laptop
                ? 'relative flex min-h-0 -mx-gutter has-data-[mode=bottom]:pb-(--panel-rail-foot)'
                : panel && !chords
                  ? 'grid min-h-0 grid-cols-[20rem_minmax(0,1fr)] landscape-phone:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[23.75rem_minmax(0,1fr)]'
                  : 'flex min-h-0 flex-col'
            }
          >
            {laptop ? (
              <EditorRail
                piece={played}
                panel={panels.rail.open}
                onPanel={panels.rail.setOpen}
                onNotes={panels.notes.show}
                found={bar ? [] : song.found}
              />
            ) : panel && !chords ? (
              <aside
                className={cn('flex min-h-0 flex-col border-r border-border bg-card', PANEL_EDGE)}
              >
                <Palette place="side" open={!folded} onOpen={(open) => fold(!open)} />
              </aside>
            ) : null}
            {laptop ? (
              <Palette place="left" aside={panels.notes.aside} onShow={panels.notes.show} />
            ) : null}
            {propertiesAt === 'left' ? propertiesZone : null}
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              <div className="relative flex min-h-0 flex-1 flex-col">
                <div className="min-h-0 flex-1">
                  <FollowPlayheadContext value={following}>
                    {viewed.shown !== 'sheet' ? (
                      <div
                        {...AREA_HOOK.on('sheet')}
                        className="h-full min-h-0 overflow-y-auto overscroll-contain"
                      >
                        <EditorSongChartView view={viewed.shown} performance={viewed.performance} />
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
                <OverTheSheet />
              </div>
              <EditorRecordingBar />
              {propertiesAt === 'bottom' ? propertiesZone : null}
              {laptop ? (
                <EditorKeyboard edge="inside" />
              ) : panel ? (
                <EditorKeyboard edge="right" />
              ) : null}
            </div>
            {propertiesAt === 'right' ? propertiesZone : null}
            {laptop ? (
              <Palette
                place="right"
                open={panels.notations.open}
                onOpen={panels.notations.setOpen}
              />
            ) : null}
            {panel || typing || chords || !idle ? null : (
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
      {laptop ? null : (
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

function OverTheSheet() {
  const { view } = useScoreEditorContext()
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
    </div>
  )
}

const EDIT_BAR = {
  row: 'z-under-dock bg-card px-3 small-phone:px-0',
  inBar:
    'scroll-edges-x scroll-edges-inverse overflow-x-auto overscroll-x-contain scrollbar-none *:min-w-10!',
} as const

function PhoneEditBar({ place }: { place: keyof typeof EDIT_BAR }) {
  const { t } = useTranslation('editor')
  return (
    <ButtonPlaceContext value={place === 'inBar' ? 'player-phone' : 'page'}>
      <Toolbar
        label={t('editActions')}
        className={cn('relative h-14 shrink-0 justify-between', EDIT_BAR[place])}
      >
        <EditActions />
        <SheetLayoutKey className={PHONE_ACTION} />
      </Toolbar>
    </ButtonPlaceContext>
  )
}
