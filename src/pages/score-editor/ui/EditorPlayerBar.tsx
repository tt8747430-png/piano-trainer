import { useNavigate } from '@tanstack/react-router'
import {
  ArrowUpDown,
  Cable,
  CircleStar,
  SlidersHorizontal,
  Layers,
  Mic,
  PanelsTopLeft,
  Piano,
  Search,
  Volume2,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useCommandSearch,
  openLook,
  useEditorState,
  useEditorActions,
  useEditorStore,
  useScoreEditorContext,
  TAKES_PAGE,
} from '@/features/edit-score'
import { selectTakesOf, useTakes } from '@/entities/take'
import { useKeysPanel } from '../model/use-keys-panel'
import { OPEN_THIS_MUSIC } from '@/shared/lib'
import { useShownLearner } from '@/shared/lib/account'
import { transposedKey, type Key } from '@piano/music'
import { ActionSearch, ViewIcon, type SearchedItem } from '@piano/ui'
import { playersOf, barAt, type Draft, FIRST_FLOW, flowOf } from '@/entities/piece'
import {
  foundPlaces,
  RECALL_COMBO,
  SongPlayerBar,
  useSongPlayerBarForm,
  type SongMenuPlace,
  type Popped,
} from '@/widgets/player'
import { useShortcuts } from '@piano/ui/lib'
import { useVersionName } from '@/widgets/player-setup'
import type { EditorDraft } from '../model/editor-draft'
import { DRAFT_ICONS, useEditorSong } from '../model/use-editor-song'
import { useBarPlayback } from '../model/use-bar-playback'
import { EditorAudio, EditorVersions, EditorView } from './EditorRail'
import {
  LayoutPanel,
  PlayersPanel,
  PropertiesPanel,
  useFoundNotations,
} from '@/widgets/score-panels'

export function EditorPlayerBar({
  draft,
  tools,
}: {
  draft?: EditorDraft | undefined
  tools: ReactNode
}) {
  const { t } = useTranslation(['player', 'songs', 'editor', 'common', 'piece'])
  const barForm = useSongPlayerBarForm()
  const learner = useShownLearner()
  const actions = useEditorActions()
  const store = useEditorStore()
  const { meta, takes, view } = useScoreEditorContext()
  const song = useEditorSong()
  const { piece } = song
  const own = piece !== undefined && (meta.kind === 'song' || meta.kind === 'version')
  const version = useVersionName(meta.id, meta.ver)
  useShortcuts(t('player:shortcuts.recording'), [
    { label: t('player:playerBar.recall'), combo: RECALL_COMBO, run: takes.recall },
  ])
  const recording = takes.stage !== 'idle'
  const recordControl = {
    on: recording,
    onToggle: recording ? takes.stop : takes.record,
    onRecall: takes.recall,
  }
  const keys = useKeysPanel()
  const navigate = useNavigate()
  const draftKey = useEditorState((state) => state.draft.key)
  const bar = useEditorState((state) => barAt(state.draft, state.caret).index + 1)
  const movement = useEditorState((state) => flowOf(state.draft).id)
  const count = useTakes((state) => selectTakesOf(state, takes.pieceId).length)
  const instruments = useEditorState((state) => playersOf(state.draft).length)
  const pageSize = useEditorState((state) => openLook(state).pageSize)
  const [popped, setPopped] = useState<Popped | null>(null)
  const commandsNow = useCommandSearch()
  const notations = useFoundNotations()
  const [search, setSearch] = useState<{ open: boolean; found: readonly SearchedItem[] }>({
    open: false,
    found: [],
  })
  const [moves, setMoves] = useState<readonly { by: number; home: Key; draft: Draft }[]>([])
  const move = useEditorState((state) => {
    const kept = new Set([state.draft, ...state.past.map((each) => each.draft)])
    return moves.findLast((each) => kept.has(each.draft))
  })
  const by = move?.by ?? 0
  const home = transposedKey(draftKey, -by, move?.home.tonic)
  const moveBy = (next: number, chosen = next === 0 ? home.tonic : undefined) => {
    const before = store.getState().draft
    actions.dispatch({
      type: 'transpose',
      semitones: next - by,
      applies: { key: true, chords: true },
      ...(chosen ? { chosen } : {}),
    })
    const after = store.getState().draft
    if (after !== before) setMoves((was) => [...was, { by: next, home, draft: after }])
  }
  const practice = () =>
    void navigate({
      to: '/play/$pieceId',
      params: { pieceId: meta.id },
      search: {
        ...(bar > 1 ? { bar } : {}),
        ...(movement === FIRST_FLOW ? {} : { flow: movement }),
        ...(meta.ver ? { ver: meta.ver } : {}),
      },
      state: OPEN_THIS_MUSIC,
      replace: true,
    })
  const playback = useBarPlayback()
  const transpose = {
    by,
    landing: draftKey,
    home,
    onBy: moveBy,
  }
  const waiting = takes.stage === 'idle' ? undefined : t('editor:recordingBar.label')
  const places: SongMenuPlace[] = [
    ...(piece
      ? [
          {
            key: 'versions',
            icon: Layers,
            label: t('rail.versions'),
            value: version,
            page: <EditorVersions piece={piece} />,
          },
        ]
      : []),
    {
      key: 'instruments',
      icon: Piano,
      label: t('rail.instruments'),
      value: String(instruments),
      page: <PlayersPanel />,
    },
    {
      key: 'layout',
      icon: PanelsTopLeft,
      label: t('rail.layout'),
      value: t(`editor:layout.pageSizes.${pageSize}`),
      page: <LayoutPanel />,
    },
    {
      key: 'properties',
      icon: SlidersHorizontal,
      label: t('editor:properties.label'),
      page: <PropertiesPanel />,
    },
  ]
  const inBar: SongMenuPlace[] = [
    {
      key: 'view',
      icon: ViewIcon,
      label: t('rail.view'),
      onSelect: () => setPopped('view'),
    },
    {
      key: 'audio',
      icon: Volume2,
      label: t('rail.audio'),
      onSelect: () => setPopped('audio'),
    },
    {
      key: 'transpose',
      icon: ArrowUpDown,
      label: t('playerBar.transpose'),
      onSelect: () => setPopped('transpose'),
    },
    {
      key: 'midi',
      icon: Cable,
      label: t('common:midi.label'),
      onSelect: () => setPopped('midi'),
    },
  ]
  const more: SongMenuPlace[] = [
    ...(!recording
      ? [
          {
            key: 'search',
            icon: Search,
            label: t('common:actionSearch.title'),
            opens: true,
            onSelect: () =>
              setSearch({
                open: true,
                found: [
                  ...notations,
                  ...commandsNow(),
                  ...song.found,
                  ...foundPlaces([...places, ...inBar], view.setMenuPlace),
                ],
              }),
          },
        ]
      : []),
    {
      key: 'credits',
      icon: CircleStar,
      label: t('playerBar.credits'),
      opens: true,
      onSelect: () => view.setCredits('menu'),
    },
    {
      key: 'recordings',
      icon: Mic,
      label: t('playerBar.recordings'),
      value: String(count),
      onSelect: () => takes.show(TAKES_PAGE),
      opens: true,
    },
  ]
  const draftRows = (draft?.acts ?? []).map((act): SongMenuPlace => ({
    key: act.key,
    icon: DRAFT_ICONS[act.key],
    label: act.label,
    onSelect: act.onSelect,
    ...(act.destructive ? { destructive: true } : {}),
  }))
  return (
    <>
      <SongPlayerBar
        form={barForm}
        title={meta.title}
        version={piece ? version : undefined}
        acts={song.acts}
        playback={playback}
        transpose={transpose}
        mode="edit"
        onPractice={practice}
        waiting={waiting}
        keysShown={keys.shown}
        onKeysShown={keys.show}
        history={song.history}
        draftStatus={draft?.status}
        record={recordControl}
        popped={popped}
        onPopped={setPopped}
        tools={tools}
        phone={{
          saveState:
            own && learner !== 'unknown'
              ? t(learner === 'guest' ? 'editor:savedHere' : 'editor:savedAccount')
              : undefined,
          view: <EditorView />,
          audio: <EditorAudio />,
          places,
          more,
          last: [
            draftRows.filter((row) => !row.destructive),
            draftRows.filter((row) => row.destructive),
          ],
          menu: {
            open: view.menu,
            onOpenChange: view.setMenu,
            place: view.menuPlace,
            onPlace: view.setMenuPlace,
          },
        }}
      />
      <ActionSearch
        found={search.found}
        open={search.open}
        onOpenChange={(open) => setSearch((was) => ({ ...was, open }))}
      />
    </>
  )
}
