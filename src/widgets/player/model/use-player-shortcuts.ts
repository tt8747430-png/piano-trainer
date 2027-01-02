import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useShortcuts, type Combo, type Shortcut } from '@piano/ui/lib'
import { PLAYER_KEYS } from './player-keys'
import type { PracticeView } from './practice-view'
import { speedTempo, stepTempo } from './speeds'
import type { PracticePlayer } from './use-practice-player'

const HALF = 0.5

const PLAYS_ONLY: ReadonlySet<Combo> = new Set<Combo>([
  PLAYER_KEYS.play,
  PLAYER_KEYS.metronome,
  PLAYER_KEYS.close,
])

type Practice = PracticePlayer['practice']

type ShortcutPlayer = Pick<
  PracticePlayer,
  | 'ownTempo'
  | 'shownTempo'
  | 'loop'
  | 'click'
  | 'setClick'
  | 'setTempo'
  | 'playListening'
  | 'setLoop'
  | 'toggleLoop'
  | 'reachLoop'
> & {
  readonly practice: Pick<
    Practice,
    'play' | 'stop' | 'prev' | 'next' | 'back' | 'jumpToBeatGroup'
  > & {
    readonly state: Pick<Practice['state'], 'playing' | 'beatGroup'>
  }
}

export function usePlayerShortcuts(
  player: ShortcutPlayer,
  view: Pick<PracticeView, 'mode'>,
  onClose: () => void,
  leaveResult: (() => void) | null,
  playsOnly = false,
): void {
  const { t } = useTranslation('player')
  const { practice } = player
  const { playing, beatGroup } = practice.state
  const [started, setStarted] = useState({ playing, from: beatGroup })
  if (started.playing !== playing) setStarted({ playing, from: playing ? beatGroup : started.from })
  const replay = () => {
    if (playing) practice.stop()
    practice.jumpToBeatGroup(started.from)
    practice.play()
  }
  const halfSpeed = () => {
    if (playing) return practice.stop()
    player.playListening(speedTempo(player.ownTempo, HALF))
  }
  const pace = (by: -1 | 1): Shortcut => ({
    label: t(by > 0 ? 'shortcuts.faster' : 'shortcuts.slower'),
    combo: by > 0 ? PLAYER_KEYS.faster : PLAYER_KEYS.slower,
    repeat: true,
    run: () => player.setTempo(stepTempo(player.shownTempo, player.ownTempo, by)),
  })
  const whilePlaying: readonly Shortcut[] = [
    {
      label: t('shortcuts.playStop'),
      combo: PLAYER_KEYS.play,
      run: playing ? practice.stop : practice.play,
    },
    { label: t('shortcuts.replay'), combo: PLAYER_KEYS.replay, run: replay },
    { label: t('shortcuts.halfSpeed'), combo: PLAYER_KEYS.halfSpeed, run: halfSpeed },
    { label: t('shortcuts.back'), combo: PLAYER_KEYS.back, run: practice.prev },
    { label: t('shortcuts.next'), combo: PLAYER_KEYS.next, run: practice.next },
    ...(view.mode === 'listen' ? [pace(1), pace(-1)] : []),
    { label: t('shortcuts.loop'), combo: PLAYER_KEYS.loop, run: player.toggleLoop },
    {
      label: t('shortcuts.metronome'),
      combo: PLAYER_KEYS.metronome,
      run: () => player.setClick(!player.click),
    },
    {
      label: t('shortcuts.start'),
      combo: PLAYER_KEYS.start,
      run: practice.back,
    },
    {
      label: t('shortcuts.reachBack'),
      combo: PLAYER_KEYS.reachBack,
      repeat: true,
      run: () => player.reachLoop('bar', -1),
    },
    {
      label: t('shortcuts.reachNext'),
      combo: PLAYER_KEYS.reachNext,
      repeat: true,
      run: () => player.reachLoop('bar', 1),
    },
    {
      label: t('shortcuts.reachStart'),
      combo: PLAYER_KEYS.reachStart,
      run: () => player.reachLoop('end', -1),
    },
    {
      label: t('shortcuts.reachEnd'),
      combo: PLAYER_KEYS.reachEnd,
      run: () => player.reachLoop('end', 1),
    },
    {
      label: t('shortcuts.close'),
      combo: PLAYER_KEYS.close,
      run: () => (player.loop ? player.setLoop(null) : onClose()),
    },
  ]
  useShortcuts(
    t('shortcuts.group'),
    leaveResult
      ? [{ label: t('shortcuts.close'), combo: PLAYER_KEYS.close, run: leaveResult }]
      : playsOnly
        ? whilePlaying.filter((each) => 'combo' in each && PLAYS_ONLY.has(each.combo))
        : whilePlaying,
  )
  useShortcuts(
    t('onScore.group'),
    leaveResult || playsOnly
      ? []
      : [
          { label: t('onScore.loopBar'), shown: [], drag: t('onScore.doubleClick') },
          { label: t('onScore.loopBars'), shown: [], drag: t('onScore.dragAcross') },
          { label: t('onScore.loopSection'), shown: [], drag: t('onScore.pressName') },
        ],
  )
}
