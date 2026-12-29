import { useOpenShortcuts } from '@/features/shortcuts-help'
import {
  Rail,
  RailPanel,
  usePanelHidden,
  type PanelWindow,
  type SearchedItem,
  Group,
  ViewIcon,
} from '@piano/ui'
import { useMemo } from 'react'
import { useStore } from 'zustand'
import { selectPanelWindow } from '@/entities/views'
import { useNavigate, useRouter, useSearch } from '@tanstack/react-router'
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
import { selectSongVersions, usePieces, useRepertoire, type Piece } from '@/entities/piece'
import { recordedMovement } from '@/entities/recording'
import { useSettingsStoreApi } from '@/entities/settings'
import { printedBars, useLiveTempo, useScoreTracks, voicesByStaff } from '@/features/playback'
import { setScoreView } from '@/features/preferences'
import { useSectionKeys, useEditorStaves, PlayersPanel, LayoutPanel } from '@/widgets/score-panels'
import { NotationPanel } from './NotationPanel'
import { elementIn, LAPTOP, SLOT_HOOK, useMediaQuery, useShortcuts } from '@piano/ui/lib'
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
  commandKeysSaid,
  useCommandLabel,
  useCommandSearch,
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

const RAIL_EDITS = [
  { command: 'score/undo', icon: Undo2 },
  { command: 'score/redo', icon: Redo2 },
  { command: 'score/copy', icon: Copy },
  { command: 'score/paste', icon: Clipboard },
] as const satisfies readonly { command: CommandId; icon: LucideIcon }[]

const DOCKED = { mode: 'left', at: { right: 32, top: 152 } } as const

export function EditorRail({
  piece,
  panel,
  onPanel,
  onNotations,
}: {
  piece: Piece | undefined
  panel: EditorPanel
  onPanel: (panel: EditorPanel) => void
  onNotations: () => void
}) {
  const { t } = useTranslation(['player', 'editor', 'common'])
  const openShortcuts = useOpenShortcuts()
  const { actions, takes } = useScoreEditorContext()
  const recording = takes.stage !== 'idle'
  const places = PLACES.filter((place) => place.panel !== 'versions' || piece)
  const { setHidden: setNotesHidden } = usePanelHidden('notes')
  useSectionKeys((category) => {
    if (isNotationCategory(category)) return onNotations()
    setNotesHidden(false)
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
  const labelOf = useCommandLabel()
  const editorKeys = useEditorKeys()
  const commandsNow = useCommandSearch()
  const edits: SearchedItem[] = RAIL_EDITS.map(({ command, icon }) => ({
    id: command,
    label: labelOf(command),
    icon,
    keys: commandKeysSaid(command, editorKeys),
    run: () => {
      actions.run(command, 'pointer')
    },
  }))
  const acts: SearchedItem[] = [
    ...(recording ? [] : edits),
    { id: 'layout', label: t('rail.layout'), icon: PanelsTopLeft, run: () => onPanel('layout') },
  ]
  const { views } = useRouter().options.context
  const place = useStore(views, selectPanelWindow) ?? DOCKED
  const win: PanelWindow = {
    ...place,
    onMode: (mode) => views.setState({ panelWindow: { ...place, mode } }),
    onMove: (at) => views.setState({ panelWindow: { ...place, at } }),
  }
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
        ...(recording ? {} : { more: commandsNow }),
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
  const open = usePieces((state) =>
    selectSongVersions(state, piece.id).list.find((each) => each.id === ver),
  )
  return (
    <SongVersions
      piece={piece}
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
  const { beside, layout = 'score' }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  return (
    <EditingViewContext value>
      <ScoreViewSettings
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
