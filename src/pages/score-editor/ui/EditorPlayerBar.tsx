import { useNavigate } from '@tanstack/react-router'
import {
  CircleStar,
  Globe,
  Clock,
  History,
  SlidersHorizontal,
  Layers,
  Mic,
  PanelsTopLeft,
  Piano,
  Trash,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  type DraftAct,
  useEditorState,
  useScoreEditorContext,
  TAKES_PAGE,
} from '@/features/edit-score'
import { useDuplicateSong } from '@/features/manage-items'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { selectTakesOf, useTakes } from '@/entities/take'
import { useFoldKeys } from '@/features/playback'
import { setScoreView } from '@/features/preferences'
import { songToShare, useShareSong } from '@/features/share'
import { useExportItems, useSongFiles } from '@/features/files'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { useAccount } from '@/shared/lib/account'
import { transposedKey, type Key } from '@piano/music'
import { Button, type MenuItem } from '@piano/ui'
import {
  fullLayout,
  playersOf,
  useSongsRepository,
  type Piece,
  barAt,
  type Draft,
  FIRST_FLOW,
  flowOf,
} from '@/entities/piece'
import {
  PhoneSongPlayerBar,
  RECALL_COMBO,
  SongPlayerBar,
  type PhonePlace,
  type Popped,
} from '@/widgets/player'
import { useShortcuts } from '@piano/ui/lib'
import { useVersionName } from '@/widgets/player-setup'
import { useSongHistory } from '@/widgets/score-view'
import type { EditorDraft } from '../model/editor-draft'
import { useRecordTake } from '../model/use-record-take'
import { EditorAudio, EditorVersions, EditorView } from './EditorRail'
import { PlayersPanel, LayoutPanel, PropertiesPanel } from '@/widgets/score-panels'

const DRAFT_ICONS: Readonly<Record<DraftAct['key'], LucideIcon>> = {
  publish: Globe,
  history: History,
  discard: Trash,
}

export function EditorPlayerBar({
  played,
  own,
  draft,
  onPrint,
}: {
  played: Piece | undefined
  own: boolean
  draft?: EditorDraft | undefined
  onPrint: () => void
}) {
  const { t } = useTranslation(['player', 'songs', 'editor', 'common', 'piece'])
  const laptop = useMediaQuery(LAPTOP)
  const { account } = useAccount()
  const { actions, meta, store, takes, transport, view } = useScoreEditorContext()
  const history = useSongHistory(meta.id, meta.title)
  const version = useVersionName(meta.id, meta.ver)
  const { record, recall } = useRecordTake()
  useShortcuts(t('player:shortcuts.recording'), [
    { label: t('player:playerBar.recall'), combo: RECALL_COMBO, run: recall },
  ])
  const recording = takes.stage !== 'idle'
  const recordControl = {
    on: recording,
    onToggle: recording ? takes.stop : record,
    onRecall: recall,
  }
  const settings = useSettingsStoreApi()
  const { folded, fold } = useFoldKeys()
  const hands = useSettings(selectScoreView).hands
  const navigate = useNavigate()
  const draftKey = useEditorState((state) => state.draft.key)
  const bar = useEditorState((state) => barAt(state.draft, state.caret).index + 1)
  const movement = useEditorState((state) => flowOf(state.draft).id)
  const count = useTakes((state) => selectTakesOf(state, takes.pieceId).length)
  const instruments = useEditorState((state) => playersOf(state.draft).length)
  const pageSize = useEditorState((state) => fullLayout(state.draft.layouts.score).pageSize)
  const [popped, setPopped] = useState<Popped | null>(null)
  const shareSong = useShareSong()
  const songs = useSongsRepository()
  const songFiles = useSongFiles()
  const exportItemsOf = useExportItems()
  const sharing = played ? songToShare(songs, played, meta.title, undefined) : null
  const duplicate = useDuplicateSong(played, meta.title)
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
      replace: true,
    })
  const acts: MenuItem[] = (
    [
      {
        key: 'credits',
        group: 'song',
        label: t('playerBar.credits'),
        onSelect: () => view.setCredits('score'),
      },
      {
        key: 'recordings',
        group: 'song',
        label: t('playerBar.recordings'),
        value: String(count),
        onSelect: () => takes.show(TAKES_PAGE),
      },
      ...(duplicate
        ? [
            {
              key: 'duplicate',
              group: 'file',
              label: t('piece:settings.duplicate'),
              onSelect: duplicate,
            },
          ]
        : []),
      ...(sharing
        ? [
            {
              key: 'share',
              group: 'file',
              label: t('songs:library.shareLink'),
              onSelect: () => shareSong(sharing),
            },
          ]
        : []),
      ...(played
        ? [
            {
              key: 'export',
              group: 'file',
              label: t('songs:export.title'),
              items: exportItemsOf(songFiles(played)),
            },
          ]
        : []),
      { key: 'print', group: 'file', label: t('print'), onSelect: onPrint },
      ...(draft?.acts ?? []).map((act) => ({
        key: act.key,
        group: act.destructive ? 'loss' : 'draft',
        label: act.label,
        destructive: act.destructive,
        onSelect: act.onSelect,
      })),
    ] satisfies MenuItem[]
  ).map((act): MenuItem => ({ ...act, unnamed: true }))
  const playback = {
    playing: meta.playing,
    resumes: false,
    onStart: actions.goToStart,
    onPlay: actions.togglePlay,
    speed: transport.speed,
    onSpeed: transport.setSpeed,
    click: transport.click,
    onClick: transport.setClick,
    loop: transport.looping,
    loopLabel: t(transport.looping ? 'playerBar.stopLoop' : 'playerBar.loop'),
    onLoop: transport.toggleLoop,
    keys: { start: { key: 'Home' }, play: { key: ' ' } },
  }
  const transpose = {
    by,
    landing: draftKey,
    home,
    onBy: moveBy,
  }
  const waiting = takes.stage === 'idle' ? undefined : t('editor:recordingBar.label')
  const keysShown = folded ? 'off' : hands ? 'hands' : 'keys'
  const onKeysShown = (next: 'hands' | 'keys' | 'off') => {
    fold(next === 'off')
    if (next !== 'off') setScoreView(settings, { hands: next === 'hands' })
  }
  if (!laptop) {
    const places: PhonePlace[] = [
      ...(played
        ? [
            {
              key: 'versions',
              icon: Layers,
              label: t('rail.versions'),
              value: version,
              page: <EditorVersions piece={played} />,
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
    const more: PhonePlace[] = [
      {
        key: 'recordings',
        icon: Mic,
        label: t('playerBar.recordings'),
        value: String(count),
        onSelect: () => takes.show(TAKES_PAGE),
        opens: true,
      },
      ...(history
        ? [
            {
              key: 'history',
              icon: History,
              label: t('history.title'),
              value: history.when,
              onSelect: history.open,
            },
          ]
        : []),
    ]
    const draftRows = (draft?.acts ?? []).map((act): PhonePlace => ({
      key: act.key,
      icon: DRAFT_ICONS[act.key],
      label: act.label,
      onSelect: act.onSelect,
      ...(act.destructive ? { destructive: true } : {}),
    }))
    return (
      <>
        <PhoneSongPlayerBar
          title={meta.title}
          saveState={
            draft?.status ??
            (own ? t(account ? 'editor:savedAccount' : 'editor:savedHere') : undefined)
          }
          playback={playback}
          audio={<EditorAudio />}
          transpose={transpose}
          mode="edit"
          onPractice={practice}
          waiting={waiting}
          keysShown={keysShown}
          onKeysShown={onKeysShown}
          view={<EditorView />}
          places={places}
          songRows={[
            {
              key: 'credits',
              icon: CircleStar,
              label: t('playerBar.credits'),
              opens: true,
              onSelect: () => view.setCredits('menu'),
            },
          ]}
          moreRows={more}
          fileActs={acts.filter((act) => act.group === 'file')}
          lastRows={[
            draftRows.filter((row) => !row.destructive),
            draftRows.filter((row) => row.destructive),
          ]}
          menu={{ open: view.menu, onOpenChange: view.setMenu }}
          record={recordControl}
        />
        {history?.layer}
      </>
    )
  }
  return (
    <SongPlayerBar
      title={meta.title}
      version={played ? version : undefined}
      acts={acts}
      playback={playback}
      transpose={transpose}
      mode="edit"
      onPractice={practice}
      waiting={waiting}
      keysShown={keysShown}
      onKeysShown={onKeysShown}
      end={
        history ? (
          <>
            <Button
              icon={Clock}
              label={t('player:history.open', { when: history.when })}
              onClick={history.open}
            >
              <span className="max-xl:hidden">
                {t('player:history.saved', { when: history.when })}
              </span>
            </Button>
            {history.layer}
          </>
        ) : null
      }
      record={recordControl}
      popped={popped}
      onPopped={setPopped}
    />
  )
}
