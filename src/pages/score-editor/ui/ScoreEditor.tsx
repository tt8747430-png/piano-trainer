import { useSearch } from '@tanstack/react-router'
import { memo, useState, type ComponentProps, type ReactNode, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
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
  useEditorActions,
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
import { AREA_HOOK, ButtonPlaceContext, Sheet, sizedBy, Toolbar } from '@piano/ui'
import {
  cn,
  LANDSCAPE_PHONE,
  LAPTOP,
  LARGE_TEXT,
  LOW_WINDOW,
  PAST_PHONE,
  useMediaQuery,
} from '@piano/ui/lib'
import { CanvasHand, CanvasZoomHost, FollowPlayheadContext } from '@piano/ui/music'
import type { EditorDraft } from '../model/editor-draft'
import { useCommandShortcuts } from '../model/use-command-shortcuts'
import { createZoomStore } from '../model/zoom-store'
import type { EditorOpening } from '../model/use-editor-address'
import { useEditorMusicView, useShownMusic } from '../model/use-editor-music-view'
import { useOpenPanels, type OpenPanels } from '../model/use-open-panels'
import { useScoreEditor } from '../model/use-score-editor'
import { useSheetCovered } from '../model/use-sheet-covered'
import { EditedSheet } from './EditedSheet'
import { EditorKeyboard } from './EditorKeyboard'
import { EditorLayouts } from './EditorLayouts'
import { EditorMusicViewProvider } from './EditorMusicViewProvider'
import { useEditorSong } from '../model/use-editor-song'
import { EditorPlayerBar } from './EditorPlayerBar'
import { EditorRecordingBar } from './EditorRecordingBar'
import { EditorRail } from './EditorRail'
import { EditorSongProvider } from './EditorSongProvider'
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
  return (
    <ScoreEditorContext value={editor}>
      <EditorMusicViewProvider>
        <EditorFollowers />
        <EditorScreen draft={draft} bar={bar} panels={panels} />
      </EditorMusicViewProvider>
    </ScoreEditorContext>
  )
}

function EditorFollowers() {
  useCommentShortcuts()
  useStavesFollowDraft()
  return null
}

const EditorScreen = memo(function EditorScreen({
  draft,
  bar,
  panels,
}: {
  draft?: EditorDraft | undefined
  bar?: ((tools: ReactNode) => ReactNode) | undefined
  panels: OpenPanels
}) {
  const { t } = useTranslation(['player', 'editor'])
  const { takes, view } = useScoreEditorContext()
  const { run } = useEditorActions()
  useKeyChooser(KEY_CHOOSER)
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
  const [zoom] = useState(createZoomStore)
  const [hand, setHand] = useState(false)
  useCommandShortcuts(run, { zoom, hand: () => setHand((on) => !on) })
  const panel = useMediaQuery(PAST_PHONE)
  const idle = takes.stage === 'idle'
  const settings = useSettingsStoreApi()
  const folded = useSettings(selectPaletteFolded)
  const fold = (next: boolean) => setPaletteFolded(settings, next)
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null)
  const [docked, setDocked] = useState<HTMLDivElement | null>(null)
  const typing = !panel && view.field !== null
  const { sheet, covered } = useSheetCovered(typing ? docked : null)
  const shown = useShownMusic()
  const following = useSettings((state) => selectScoreView(state).followPlayhead)
  const chords = shown !== 'sheet'
  const barTools = sideways ? <PhoneEditBar place="inBar" /> : null
  return (
    <EditorSongProvider draft={draft} onPrint={() => setPrinting(true)}>
      <CanvasZoomHost value={laptop ? zoom.show : null}>
        <div inert={takes.open} className={cn(SCORE_SCREEN, SCORE_FOOT)}>
          <div {...AREA_HOOK.on('bar')} className="z-dock">
            {bar ? bar(barTools) : <EditorPlayerBar draft={draft} tools={barTools} />}
            {laptop ? (
              <EditorToolbar
                onExport={() => setExporting(true)}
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
            {...sizedBy('rail-foot')}
            className={
              laptop
                ? 'relative flex min-h-0 -mx-gutter has-data-[mode=bottom]:pb-[var(--live-rail-foot,var(--panel-rail-foot))]'
                : panel && !chords
                  ? 'grid min-h-0 grid-cols-[20rem_minmax(0,1fr)] landscape-phone:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[23.75rem_minmax(0,1fr)]'
                  : 'flex min-h-0 flex-col'
            }
          >
            {laptop ? (
              <EditorRail
                panel={panels.rail.open}
                onPanel={panels.rail.setOpen}
                onNotes={panels.notes.show}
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
                    {shown !== 'sheet' ? (
                      <div
                        {...AREA_HOOK.on('sheet')}
                        className="h-full min-h-0 overflow-y-auto overscroll-contain"
                      >
                        <EditorChart view={shown} />
                      </div>
                    ) : (
                      <EditorLayouts>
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
      <EditorExport open={exporting} onOpenChange={setExporting} />
      {printing ? <EditorPrint layout={layout} onDone={() => setPrinting(false)} /> : null}
    </EditorSongProvider>
  )
})

function EditorChart({ view }: { view: ComponentProps<typeof EditorSongChartView>['view'] }) {
  const { performance } = useEditorMusicView()
  return <EditorSongChartView view={view} performance={performance} />
}

function EditorExport({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { piece } = useEditorSong()
  return <SongExportSheet piece={open ? (piece ?? null) : null} onOpenChange={onOpenChange} />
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
