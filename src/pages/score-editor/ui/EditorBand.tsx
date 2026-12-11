import { useNavigate } from '@tanstack/react-router'
import {
  CircleStar,
  Globe,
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
import { useDuplicateSong } from '@/features/edit-piece'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { selectTakesOf, useTakes } from '@/entities/take'
import { useFoldKeys } from '@/features/live-keyboard'
import { barAt, type Draft } from '@/features/score-editor'
import { setScoreView } from '@/features/set-preference'
import { songToShare, useShareSong } from '@/features/share-song'
import { useExportItems, useSongFiles } from '@/features/song-files'
import { useKeyName } from '@/shared/i18n'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { transposedKey } from '@/shared/lib/music'
import type { MenuItem } from '@/shared/ui'
import { fullLayout, type Piece } from '@/entities/piece'
import type { DraftAct } from '@/features/edit-original'
import {
  PhoneScoreBand,
  RECALL_COMBO,
  ScoreBand,
  type PhonePlace,
  type Popped,
} from '@/widgets/score-band'
import { useShortcuts } from '@/shared/lib/shortcuts'
import { useBuiltInName } from '@/widgets/player-setup'
import { HistoryPill, useSongHistory } from '@/widgets/sheet-music'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import type { EditorDraft } from '../model/editor-draft'
import { TAKES_PAGE } from '../model/use-editor-takes'
import { useRecordTake } from '../model/use-record-take'
import { EditorAudio, EditorVersions, EditorView } from './EditorRail'
import { InstrumentsPanel } from './InstrumentsPanel'
import { LayoutPanel } from './LayoutPanel'
import { PropertiesPanel } from './PropertiesPanel'

const DRAFT_ICONS: Readonly<Record<DraftAct['key'], LucideIcon>> = {
  publish: Globe,
  history: History,
  discard: Trash,
}

export function EditorBand({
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
  const version = useBuiltInName(meta.id, 'original')
  const { record, recall } = useRecordTake()
  useShortcuts(t('player:shortcuts.recording'), [
    { label: t('player:band.recall'), combo: RECALL_COMBO, run: recall },
  ])
  const recording = takes.stage !== 'idle'
  const bandRecord = { on: recording, onToggle: recording ? takes.stop : record, onRecall: recall }
  const settings = useSettingsStoreApi()
  const { folded, fold } = useFoldKeys()
  const hands = useSettings(selectScoreView).hands
  const navigate = useNavigate()
  const keyName = useKeyName()
  const draftKey = useEditorState((state) => state.draft.key)
  const bar = useEditorState((state) => barAt(state.draft, state.caret).index + 1)
  const count = useTakes((state) => selectTakesOf(state, takes.pieceId).length)
  const instruments = useEditorState(
    (state) => state.draft.staves.length + (state.draft.leadSheet ? 0 : 1),
  )
  const pageSize = useEditorState((state) => fullLayout(state.draft.layout).pageSize)
  const [popped, setPopped] = useState<Popped | null>(null)
  const shareSong = useShareSong()
  const songFiles = useSongFiles()
  const exportItemsOf = useExportItems()
  const sharing = played ? songToShare(played, meta.title, undefined) : null
  const duplicate = useDuplicateSong(played, meta.title)
  const [moves, setMoves] = useState<readonly { by: number; draft: Draft }[]>([])
  const by = useEditorState((state) => {
    const kept = new Set([state.draft, ...state.past.map((each) => each.draft)])
    return moves.findLast((each) => kept.has(each.draft))?.by ?? 0
  })
  const moveBy = (next: number) => {
    const before = store.getState().draft
    actions.dispatch({
      type: 'transpose',
      semitones: next - by,
      applies: { key: true, chords: true },
    })
    const after = store.getState().draft
    if (after !== before) setMoves((was) => [...was, { by: next, draft: after }])
  }
  const practice = () =>
    void navigate({
      to: '/play/$pieceId',
      params: { pieceId: meta.id },
      search: bar > 1 ? { bar } : {},
      replace: true,
    })
  const acts: MenuItem[] = (
    [
      {
        key: 'credits',
        group: 'song',
        label: t('band.credits'),
        onSelect: () => view.setCredits('score'),
      },
      {
        key: 'recordings',
        group: 'song',
        label: t('band.recordings'),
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
    onStart: actions.goToStart,
    onPlay: actions.togglePlay,
    speed: transport.speed,
    onSpeed: transport.setSpeed,
    click: transport.click,
    onClick: transport.setClick,
    loop: transport.looping,
    loopLabel: t(transport.looping ? 'band.stopLoop' : 'band.loop'),
    onLoop: transport.toggleLoop,
    keys: { start: { key: 'Home' }, play: { key: ' ' } },
  }
  const transpose = {
    by,
    key: keyName(draftKey),
    home: keyName(transposedKey(draftKey, -by)),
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
        page: <InstrumentsPanel />,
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
        page: <PropertiesPanel stacked />,
      },
    ]
    const more: PhonePlace[] = [
      {
        key: 'recordings',
        icon: Mic,
        label: t('band.recordings'),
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
        <PhoneScoreBand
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
              label: t('band.credits'),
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
          record={bandRecord}
        />
        {history?.layer}
      </>
    )
  }
  return (
    <ScoreBand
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
      end={history ? <HistoryPill history={history} /> : null}
      record={bandRecord}
      popped={popped}
      onPopped={setPopped}
    />
  )
}
