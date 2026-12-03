import { useNavigate } from '@tanstack/react-router'
import {
  CircleStar,
  Globe,
  History,
  Layers,
  Mic,
  PanelsTopLeft,
  Piano,
  Trash,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { selectTakesOf, useTakes } from '@/entities/take'
import { useFoldKeys } from '@/features/live-keyboard'
import { barAt } from '@/features/score-editor'
import { setScoreView } from '@/features/set-preference'
import { useKeyName } from '@/shared/i18n'
import { LAPTOP, useMediaQuery } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { transposedKey } from '@/shared/lib/music'
import type { MenuItem } from '@/shared/ui'
import type { Piece } from '@/entities/piece'
import type { DraftAct } from '@/features/edit-original'
import { PhoneScoreBand, ScoreBand, type PhonePlace, type Popped } from '@/widgets/score-band'
import { HistoryPill, useSongHistory } from '@/widgets/sheet-music'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import type { EditorDraft } from '../model/editor-draft'
import { TAKES_PAGE } from '../model/use-editor-takes'
import { EditorAudio, EditorVersions, EditorView } from './EditorRail'
import { InstrumentsPanel } from './InstrumentsPanel'
import { LayoutPanel } from './LayoutPanel'

/** The glyph each of a draft's acts wears in ☰ (the board's Pub, Hist, Disc). */
const DRAFT_ICONS: Readonly<Record<DraftAct['key'], LucideIcon>> = {
  publish: Globe,
  history: History,
  discard: Trash,
}

/**
 * The editor's band (R74): on a laptop EditorLaptop's `BANDHDR`, the Player's band in Edit at the same
 * places; on a phone the Editor board's `PHBAND` and ☰, the Player's phone header in Edit. Its
 * transport plays the draft from the caret (Loop repeats the notes chosen, or the caret's bar); the key
 * pill transposes the draft itself, a semitone an edit Undo takes back; Practice opens the Player at
 * the caret's bar. The laptop's name menu holds Credits and Recordings, the file's acts and a draft's;
 * the phone's ☰ the places (Versions, Instruments, Layout), Transpose, Credits, MIDI keyboard,
 * Recordings and Version history, then the same acts.
 */
export function EditorBand({
  played,
  own,
  draft,
  onExport,
  onPrint,
}: {
  /** The song the Player opens: its versions. */
  played: Piece | undefined
  /** The learner's own song or version: where it is saved, said under its name in ☰. */
  own: boolean
  draft?: EditorDraft | undefined
  /** Export, where the learner's own song can be written to a file. */
  onExport?: (() => void) | undefined
  onPrint: () => void
}) {
  const { t } = useTranslation(['player', 'songs', 'editor', 'common'])
  const laptop = useMediaQuery(LAPTOP)
  const { account } = useAccount()
  const { actions, meta, takes, transport, view } = useScoreEditorContext()
  const history = useSongHistory(meta.id, meta.title)
  const settings = useSettingsStoreApi()
  const { folded, fold } = useFoldKeys()
  const hands = useSettings(selectScoreView).hands
  const navigate = useNavigate()
  const keyName = useKeyName()
  const draftKey = useEditorState((state) => state.draft.key)
  const bar = useEditorState((state) => barAt(state.draft, state.caret).index + 1)
  const count = useTakes((state) => selectTakesOf(state, takes.pieceId).length)
  const [popped, setPopped] = useState<Popped | null>(null)
  // Semitones the band has moved the draft since the editor opened: Back to the key it opened in.
  const [by, setBy] = useState(0)
  const moveBy = (next: number) => {
    actions.dispatch({
      type: 'transpose',
      semitones: next - by,
      applies: { key: true, chords: true },
    })
    setBy(next)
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
      ...(onExport
        ? [{ key: 'export', group: 'file', label: t('songs:export.title'), onSelect: onExport }]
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
              page: <EditorVersions piece={played} />,
            },
          ]
        : []),
      { key: 'instruments', icon: Piano, label: t('rail.instruments'), page: <InstrumentsPanel /> },
      { key: 'layout', icon: PanelsTopLeft, label: t('rail.layout'), page: <LayoutPanel /> },
    ]
    const more: PhonePlace[] = [
      {
        key: 'recordings',
        icon: Mic,
        label: t('band.recordings'),
        value: String(count),
        onSelect: () => takes.show(TAKES_PAGE),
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
      ...(act.key === 'history' ? { page: undefined } : {}),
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
          onEdit={() => undefined}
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
        />
        {history?.layer}
      </>
    )
  }
  return (
    <ScoreBand
      title={meta.title}
      acts={acts}
      playback={playback}
      transpose={transpose}
      mode="edit"
      onPractice={practice}
      onEdit={() => undefined}
      waiting={waiting}
      keysShown={keysShown}
      onKeysShown={onKeysShown}
      end={history ? <HistoryPill history={history} /> : null}
      popped={popped}
      onPopped={setPopped}
    />
  )
}
