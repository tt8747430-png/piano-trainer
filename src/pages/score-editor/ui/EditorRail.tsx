import { useOpenShortcuts } from '@/features/shortcuts-help'
import { Rail, RailPanel, usePanelWindow, type SearchedItem, Group, ViewIcon } from '@piano/ui'
import { useMemo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  Clipboard,
  Copy,
  Layers,
  Music,
  PanelsTopLeft,
  Piano,
  Redo2,
  Undo2,
  Volume2,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  barsOf,
  flowOf,
  selectSongVersions,
  usePieces,
  useRepertoire,
  type Piece,
} from '@/entities/piece'
import { recordedMovement } from '@/entities/recording'
import { useSettingsStoreApi } from '@/entities/settings'
import { printedBars, useLiveTempo, useScoreTracks, voicesByStaff } from '@/features/playback'
import { setScoreView } from '@/features/preferences'
import {
  LayoutPanel,
  PlayersPanel,
  useEditorStaves,
  useFoundNotations,
  useScoreLayouts,
  useSectionKeys,
} from '@/widgets/score-panels'
import { NotationPanel } from './NotationPanel'
import {
  elementIn,
  LAPTOP,
  SLOT_HOOK,
  useMediaQuery,
  useShortcuts,
  keysSaid,
  useShortcutsPlatform,
} from '@piano/ui/lib'
import { useSetSearch } from '@/shared/lib'
import {
  SoundSettings,
  AudioRecordings,
  SongVersions,
  EditingViewContext,
  ScoreLayoutRows,
  ScoreViewSettings,
} from '@/widgets/player-setup'
import {
  type CommandId,
  useCommand,
  useCommandSearch,
  type CommandView,
  useEditorState,
  useMovementKey,
  useScoreEditorContext,
  arrangeDraft,
  type EditorPanel,
  type EditSearch,
  isNotationCategory,
} from '@/features/edit-score'
import { useEditorMusicView } from '../model/use-editor-music-view'
import { useEditorSong } from '../model/use-editor-song'

const PLACES: readonly {
  readonly panel: Exclude<EditorPanel, 'none'>
  readonly icon: LucideIcon
}[] = [
  { panel: 'versions', icon: Layers },
  { panel: 'view', icon: ViewIcon },
  { panel: 'notation', icon: Music },
  { panel: 'instruments', icon: Piano },
  { panel: 'layout', icon: PanelsTopLeft },
  { panel: 'audio', icon: Volume2 },
]

function useRailEdits(): readonly SearchedItem[] {
  const mac = useShortcutsPlatform()
  const found = (id: CommandId, icon: LucideIcon, command: CommandView): SearchedItem => ({
    id,
    label: command.label,
    icon,
    keys: keysSaid(command.caps, mac),
    reason: command.state.enabled ? undefined : command.reason,
    run: () => command.run('pointer'),
  })
  return [
    found('score/undo', Undo2, useCommand('score/undo')),
    found('score/redo', Redo2, useCommand('score/redo')),
    found('score/copy', Copy, useCommand('score/copy')),
    found('score/paste', Clipboard, useCommand('score/paste')),
  ]
}

const DOCKED = { mode: 'left', at: { right: 32, top: 152 } } as const

export function EditorRail({
  panel,
  onPanel,
  onNotes,
}: {
  panel: EditorPanel
  onPanel: (panel: EditorPanel) => void
  onNotes: () => void
}) {
  const { t } = useTranslation(['player', 'editor', 'common'])
  const openShortcuts = useOpenShortcuts()
  const { takes, view, meta } = useScoreEditorContext()
  const { piece, found } = useEditorSong()
  const recording = takes.stage !== 'idle'
  const places = PLACES.filter((place) => place.panel !== 'versions' || piece)
  useSectionKeys((category) => {
    if (isNotationCategory(category)) return view.openNotations()
    onNotes()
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
  useShortcuts(t('common:panels'), [
    {
      label: t('common:foldPanel'),
      combo: { code: 'Backslash', mod: true },
      run: () => onPanel(panel === 'none' ? 'notation' : 'none'),
    },
  ])
  const commandsNow = useCommandSearch()
  const notations = useFoundNotations()
  const edits = useRailEdits()
  const acts: SearchedItem[] = [
    ...(recording ? [] : edits),
    { id: 'layout', label: t('rail.layout'), icon: PanelsTopLeft, run: () => onPanel('layout') },
  ]
  const win = usePanelWindow('rail', DOCKED)
  return (
    <Rail
      id="score-settings"
      label={t('editor:panels.score-settings')}
      places={places.map((place) => ({
        value: place.panel,
        label: t(`rail.${place.panel}`),
        icon: place.icon,
        tip: place.panel === 'notation' ? t('editor:accompany.title') : undefined,
      }))}
      value={panel === 'none' ? null : panel}
      onValue={(next) => onPanel(next ?? 'none')}
      search={{
        actions: acts,
        ...(recording
          ? {}
          : {
              more: () => [
                ...notations,
                ...commandsNow(),
                ...(meta.kind === 'example' ? [] : found),
              ],
            }),
        onShortcuts: openShortcuts,
        slash: false,
      }}
      win={win}
      panel={
        panel === 'versions' && piece ? (
          <RailPanel title={t('rail.versions')}>
            <EditorVersions piece={piece} />
          </RailPanel>
        ) : panel === 'view' ? (
          <RailPanel title={t('rail.view')}>
            <EditorView />
          </RailPanel>
        ) : panel === 'notation' ? (
          <NotationPanel title={t('editor:accompany.title')} />
        ) : panel === 'instruments' ? (
          <PlayersPanel />
        ) : panel === 'layout' ? (
          <RailPanel title={t('rail.layout')}>
            <LayoutPanel />
          </RailPanel>
        ) : panel === 'audio' ? (
          <RailPanel title={t('rail.audio')}>
            <EditorAudio />
          </RailPanel>
        ) : null
      }
    />
  )
}

export function EditorVersions({ piece }: { piece: Piece }) {
  const navigate = useNavigate()
  const { ver } = useScoreEditorContext().meta
  const movement = useEditorState((state) => flowOf(state.draft).id)
  const open = usePieces((state) =>
    selectSongVersions(state, piece.id).list.find((each) => each.id === ver),
  )
  return (
    <SongVersions
      piece={piece}
      movement={movement}
      current={ver ?? 'original'}
      kept={open?.params ?? {}}
      onOpen={(opened) => {
        const params = { pieceId: piece.id }
        if (opened.saved || opened.id === 'original')
          void navigate({
            to: '/edit/$pieceId',
            params,
            search: { panel: 'versions', ...(opened.saved ? { ver: opened.id } : {}) },
          })
        else
          void navigate({
            to: '/play/$pieceId',
            params,
            search: opened.harmony === null ? { version: opened.id } : { harmony: opened.harmony },
          })
      }}
    />
  )
}

export function EditorView() {
  const { t } = useTranslation('player')
  const settings = useSettingsStoreApi()
  const { shown, needs, performance } = useEditorMusicView()
  const laptop = useMediaQuery(LAPTOP)
  const voices = useMemo(() => voicesByStaff(performance.notes), [performance.notes])
  const draft = useEditorState((state) => state.draft)
  const { shown: layout, beside } = useScoreLayouts()
  const setSearch = useSetSearch<EditSearch>()
  return (
    <EditingViewContext value>
      <ScoreViewSettings
        room="beside-notes"
        view={shown}
        words={needs.lyrics !== 'words'}
        reasons={Object.fromEntries(
          Object.entries(needs).map(([each, need]) => [each, t(`needs.${need}`)]),
        )}
        onPick={(music) => setScoreView(settings, { music })}
      />
      {laptop ? (
        <Group label={t('parts.title')}>
          <ScoreLayoutRows
            music={draft}
            voices={voices}
            layout={layout}
            beside={beside}
            onBeside={(next) => setSearch({ beside: next })}
          />
        </Group>
      ) : null}
    </EditingViewContext>
  )
}

export function EditorAudio() {
  const { meta } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const performance = useMemo(() => arrangeDraft(draft), [draft])
  const tracks = useScoreTracks({
    staves: draft.staves,
    piano: !draft.leadSheet,
    pianoAt: draft.pianoAt,
    recording: false,
    notes: performance.notes,
  })
  const [staves, setStaves] = useEditorStaves()
  const movement = useMovementKey()
  const starts = useMemo(() => barsOf(draft).map((bar) => bar.start), [draft])
  const live = useLiveTempo(movement, performance, starts, draft.tempo)
  const syncBars = useMemo(() => printedBars(arrangeDraft(draft, { unfold: true })), [draft])
  const original = useRepertoire().piece(meta.id)
  return (
    <SoundSettings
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
