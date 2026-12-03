import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { selectTakesOf, useTakes } from '@/entities/take'
import { useFoldKeys } from '@/features/live-keyboard'
import { barAt } from '@/features/score-editor'
import { setScoreView } from '@/features/set-preference'
import { useKeyName } from '@/shared/i18n'
import { transposedKey } from '@/shared/lib/music'
import type { MenuItem } from '@/shared/ui'
import { ScoreBand, type Popped } from '@/widgets/score-band'
import { SongHistory } from '@/widgets/sheet-music'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { TAKES_PAGE } from '../model/use-editor-takes'

/**
 * The editor's band on a laptop (R74, EditorLaptop's `BANDHDR`): the Player's band in Edit, at the same
 * places. Its transport plays the draft from the caret (Loop repeats the notes chosen, or the caret's
 * bar); the key pill transposes the draft itself, a semitone an edit Undo takes back; Practice opens the
 * Player at the caret's bar; at its end Version history and Piano keys.
 */
export function EditorBand({
  onExport,
  onPrint,
}: {
  /** Export, where the learner's own song can be written to a file. */
  onExport?: (() => void) | undefined
  onPrint: () => void
}) {
  const { t } = useTranslation(['player', 'songs', 'editor', 'common'])
  const { actions, meta, takes, transport, view } = useScoreEditorContext()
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
    ] satisfies MenuItem[]
  ).map((act): MenuItem => ({ ...act, unnamed: true }))
  return (
    <ScoreBand
      title={meta.title}
      acts={acts}
      playback={{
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
      }}
      transpose={{
        by,
        key: keyName(draftKey),
        home: keyName(transposedKey(draftKey, -by)),
        onBy: moveBy,
      }}
      mode="edit"
      onPractice={practice}
      onEdit={() => undefined}
      waiting={takes.stage === 'idle' ? undefined : t('editor:recordingBar.label')}
      keysShown={folded ? 'off' : hands ? 'hands' : 'keys'}
      onKeysShown={(next) => {
        fold(next === 'off')
        if (next !== 'off') setScoreView(settings, { hands: next === 'hands' })
      }}
      end={<SongHistory pieceId={meta.id} title={meta.title} />}
      popped={popped}
      onPopped={setPopped}
    />
  )
}
