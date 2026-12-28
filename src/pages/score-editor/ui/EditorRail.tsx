import { useOpenShortcuts } from '@/features/shortcuts-help'
import { PanelGroup, RailActions } from '@piano/ui'
import { ViewIcon } from '@piano/ui/music'
import { useMemo, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import {
  Clipboard,
  Copy,
  Layers,
  Music,
  PanelsTopLeft,
  Piano,
  Redo2,
  SlidersHorizontal,
  Undo2,
  Volume2,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { selectSongVersions, usePieces, useRepertoire, type Piece } from '@/entities/piece'
import { recordedMovement } from '@/entities/recording'
import { useSettingsStoreApi } from '@/entities/settings'
import { printedBars, useLiveTempo, useScoreTracks, voicesByStaff } from '@/features/playback'
import { setScoreView } from '@/features/preferences'
import {
  useSectionKeys,
  useEditorStaves,
  PlayersPanel,
  LayoutPanel,
  PropertiesPanel,
} from '@/widgets/score-panels'
import { NotationPanel } from './NotationPanel'
import { useShortcuts } from '@piano/ui/lib'
import { cn, elementIn, SLOT_HOOK } from '@piano/ui/lib'
import { useSetSearch } from '@/shared/lib'
import {
  Rail,
  RailButton,
  RailPanel,
  RailPanelWindow,
  type PanelMode,
  type PanelWindow,
  RailPanelWidth,
  ResizeGrip,
  type SearchedAction,
} from '@piano/ui'
import {
  AudioPanel,
  AudioRecordings,
  SongVersions,
  EditingViewContext,
  LayoutRows,
  ViewPanel,
} from '@/widgets/player-setup'
import {
  type CommandId,
  commandKeysSaid,
  useCommandLabel,
  useEditorKeys,
  useEditorState,
  useMovementKey,
  useScoreEditorContext,
  arrangeDraft,
  type EditorPanel,
  type EditSearch,
  isNotationCategory,
} from '@/features/edit-score'
import { useEditorMusicView } from '../model/use-editor-music-view'

const PANEL_LEAST = 280
const PANEL_MOST = 520
export const PANEL_WIDTH = 352

const PLACES: readonly {
  readonly panel: Exclude<EditorPanel, 'none'>
  readonly icon: LucideIcon
}[] = [
  { panel: 'versions', icon: Layers },
  { panel: 'view', icon: ViewIcon },
  { panel: 'notation', icon: Music },
  { panel: 'instruments', icon: Piano },
  { panel: 'properties', icon: SlidersHorizontal },
  { panel: 'layout', icon: PanelsTopLeft },
  { panel: 'audio', icon: Volume2 },
]

const RAIL_EDITS = [
  { command: 'score/undo', icon: Undo2 },
  { command: 'score/redo', icon: Redo2 },
  { command: 'score/copy', icon: Copy },
  { command: 'score/paste', icon: Clipboard },
] as const satisfies readonly { command: CommandId; icon: LucideIcon }[]

const FLOAT_AT = { right: 32, top: 152 }
const FLOAT_HEIGHT = 640
const FLOAT_LEAST = 240

export function EditorRail({
  piece,
  panel,
  onPanel,
  onNotations,
  width,
  onWidth,
}: {
  piece: Piece | undefined
  panel: EditorPanel
  onPanel: (panel: EditorPanel) => void
  onNotations: () => void
  width: number
  onWidth: (width: number) => void
}) {
  const { t } = useTranslation(['player', 'editor', 'common'])
  const openShortcuts = useOpenShortcuts()
  const { actions, takes } = useScoreEditorContext()
  const recording = takes.stage !== 'idle'
  const places = PLACES.filter((place) => place.panel !== 'versions' || piece)
  const toggle = (place: Exclude<EditorPanel, 'none'>) => onPanel(panel === place ? 'none' : place)
  useSectionKeys((category) => {
    if (isNotationCategory(category)) return onNotations()
    requestAnimationFrame(() =>
      elementIn(
        document,
        `${SLOT_HOOK.is('notes-zone')} button:not(:disabled)`,
        HTMLElement,
      )?.focus({
        preventScroll: true,
      }),
    )
  })
  useShortcuts(t('shortcuts.panels'), [
    {
      label: t('common:foldPanel'),
      combo: { code: 'Backslash', mod: true },
      run: () => onPanel(panel === 'none' ? 'notation' : 'none'),
    },
  ])
  const labelOf = useCommandLabel()
  const editorKeys = useEditorKeys()
  const edits: SearchedAction[] = RAIL_EDITS.map(({ command, icon }) => ({
    id: command,
    label: labelOf(command),
    icon,
    keys: commandKeysSaid(command, editorKeys),
    run: () => {
      actions.run(command, 'pointer')
    },
  }))
  const acts: SearchedAction[] = [
    ...(recording ? [] : edits),
    { id: 'layout', label: t('rail.layout'), icon: PanelsTopLeft, run: () => onPanel('layout') },
  ]
  const fold = () => onPanel('none')
  const [mode, setMode] = useState<PanelMode>('left')
  const [at, setAt] = useState(FLOAT_AT)
  const [height, setHeight] = useState(FLOAT_HEIGHT)
  const win: PanelWindow = {
    mode,
    at,
    height,
    onMode: setMode,
    onMove: setAt,
    onSize: (size) => {
      onWidth(Math.round(Math.max(PANEL_LEAST, Math.min(PANEL_MOST, size.width))))
      setHeight(Math.round(Math.max(FLOAT_LEAST, size.height)))
    },
  }
  const sided = mode === 'left' || mode === 'right'
  return (
    <>
      <Rail
        label={t('common:panels')}
        value={panel === 'none' ? null : panel}
        foot={<RailActions onShortcuts={openShortcuts} actions={acts} slash={false} />}
        panel={
          <RailPanelWindow value={win}>
            <RailPanelWidth value={width}>
              {panel === 'versions' && piece ? (
                <RailPanel title={t('rail.versions')} onFold={fold}>
                  <EditorVersions piece={piece} />
                </RailPanel>
              ) : panel === 'view' ? (
                <RailPanel title={t('rail.view')} onFold={fold}>
                  <EditorView />
                </RailPanel>
              ) : panel === 'notation' ? (
                <NotationPanel title={t('editor:accompany.title')} onFold={fold} />
              ) : panel === 'instruments' ? (
                <PlayersPanel onFold={fold} />
              ) : panel === 'properties' ? (
                <RailPanel title={t('rail.properties')} onFold={fold}>
                  <PropertiesPanel />
                </RailPanel>
              ) : panel === 'layout' ? (
                <RailPanel title={t('rail.layout')} onFold={fold}>
                  <LayoutPanel />
                </RailPanel>
              ) : panel === 'audio' ? (
                <RailPanel title={t('rail.audio')} onFold={fold}>
                  <EditorAudio />
                </RailPanel>
              ) : null}
            </RailPanelWidth>
          </RailPanelWindow>
        }
      >
        {places.map((place) => (
          <RailButton
            key={place.panel}
            label={t(`rail.${place.panel}`)}
            {...(place.panel === 'notation' ? { tip: t('editor:accompany.title') } : {})}
            icon={place.icon}
            value={place.panel}
            onClick={() => toggle(place.panel)}
          />
        ))}
      </Rail>
      {!sided || panel === 'none' || (panel === 'versions' && !piece) ? null : (
        <div className={cn('flex', mode === 'right' && 'order-2')}>
          <ResizeGrip
            orientation="vertical"
            label={t('editor:resize.panel')}
            value={width}
            min={PANEL_LEAST}
            max={PANEL_MOST}
            flip={mode === 'right'}
            onChange={onWidth}
          />
        </div>
      )}
    </>
  )
}

export function EditorVersions({ piece }: { piece: Piece }) {
  const navigate = useNavigate()
  const { ver } = useScoreEditorContext().meta
  const open = usePieces((state) =>
    selectSongVersions(state, piece.id).list.find((each) => each.id === ver),
  )
  return (
    <SongVersions
      piece={piece}
      current={ver ?? 'original'}
      kept={open?.params ?? {}}
      onOpen={(opened) =>
        void navigate({
          to: '/play/$pieceId',
          params: { pieceId: piece.id },
          search: opened.saved
            ? { ver: opened.id }
            : opened.harmony !== null
              ? { harmony: opened.harmony }
              : { version: opened.id },
        })
      }
    />
  )
}

export function EditorView() {
  const { t } = useTranslation('player')
  const settings = useSettingsStoreApi()
  const { shown, needs, performance } = useEditorMusicView()
  const voices = useMemo(() => voicesByStaff(performance.notes), [performance.notes])
  const draft = useEditorState((state) => state.draft)
  const { beside, layout = 'score' }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  return (
    <EditingViewContext value>
      <ViewPanel
        view={shown}
        words={needs.lyrics !== 'words'}
        reasons={Object.fromEntries(
          Object.entries(needs).map(([each, need]) => [each, t(`needs.${need}`)]),
        )}
        onPick={(music) => setScoreView(settings, { music })}
      />
      <PanelGroup label={t('parts.title')}>
        <LayoutRows
          music={draft}
          voices={voices}
          layout={layout}
          beside={beside}
          onBeside={(next) => setSearch({ beside: next })}
        />
      </PanelGroup>
    </EditingViewContext>
  )
}

export function EditorAudio() {
  const { meta } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const performance = useMemo(() => arrangeDraft(draft), [draft])
  const voices = useMemo(() => voicesByStaff(performance.notes), [performance.notes])
  const tracks = useScoreTracks({
    staves: draft.staves,
    piano: !draft.leadSheet,
    recording: false,
    voices,
  })
  const [staves, setStaves] = useEditorStaves()
  const movement = useMovementKey()
  const live = useLiveTempo(movement, performance, draft.tempo)
  const syncBars = useMemo(() => printedBars(arrangeDraft(draft, { unfold: true })), [draft])
  const original = useRepertoire().piece(meta.id)
  return (
    <AudioPanel
      tracks={tracks}
      staves={staves}
      onStaves={setStaves}
      live={live}
      recordings={
        <AudioRecordings
          songId={movement}
          piece={recordedMovement(original, movement)}
          bars={syncBars}
        />
      }
    />
  )
}
