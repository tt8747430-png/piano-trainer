import {
  AudioWaveform,
  EyeOff,
  Hand,
  Hourglass,
  ListEnd,
  ListPlus,
  ListRestart,
  Repeat,
  TrendingUp,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  BETWEEN,
  type PlayerBarChoice,
  type PracticePlayer,
  type PracticeView,
} from '@/widgets/player'
import { loopParam } from '@/features/playback'
import { selectPlayback, useSettings } from '@/entities/settings'
import { SWING_FEELS } from '@/shared/lib/schedule'
import { HANDS, type Hands } from '@piano/music'
import type { PlaysOn } from './use-movements'
import { FROM_MEMORY, type FromMemory } from './from-memory'
import type { NamedLoop } from './use-played-loops'
import { LOOP_GROWTHS, type LoopGrowth } from './growing-loop'

export interface MemoryChoice {
  readonly hidden: FromMemory | undefined
  readonly onHidden: (hidden: FromMemory | undefined) => void
}

export interface GrowthChoice {
  readonly way: LoopGrowth | undefined
  readonly onWay: (way: LoopGrowth | undefined) => void
}

export interface TurnsChoice {
  readonly on: boolean
  readonly start: () => void
  readonly onHands: (hands: Hands) => void
}

export function usePaceChoices(
  player: PracticePlayer,
  view: PracticeView,
  {
    myPart,
    twoHands,
    swings,
    memory,
    loops,
    growth,
    turns,
    atTheEnd,
  }: {
    myPart: PlayerBarChoice | null
    twoHands: boolean
    swings: boolean
    memory: MemoryChoice | null
    loops: readonly NamedLoop[]
    growth: GrowthChoice | null
    turns: TurnsChoice | null
    atTheEnd: PlaysOn | null
  },
): readonly PlayerBarChoice[] {
  const { t } = useTranslation(['player', 'common'])
  const speedStep = useSettings((state) => selectPlayback(state).speedStep)
  const mode: PlayerBarChoice = {
    key: 'mode',
    icon: Hourglass,
    label: t('playerBar.mode'),
    options: (['listen', 'wait', 'follow', 'rhythm'] as const).map((value) => ({
      value,
      label: t(`playerBar.${value}`),
      detail: t(`playerBar.does.${value}`),
      chosen: view.mode === value,
      pick: () => (value === 'listen' ? player.listenAt(player.tempo) : player.setMode(value)),
    })),
  }
  const hands: PlayerBarChoice = {
    key: 'hands',
    icon: Hand,
    label: t('hands'),
    ...(turns ? { info: t('handsInTurn.about') } : {}),
    options: [
      ...HANDS.map((value) => ({
        value,
        label: t(`common:hands.${value}`),
        chosen: !turns?.on && view.hands === value,
        pick: () => (turns ? turns.onHands(value) : player.setHands(value)),
      })),
      ...(turns
        ? [
            {
              value: 'in-turn',
              label: t('handsInTurn.label'),
              chosen: turns.on,
              pick: turns.start,
            },
          ]
        : []),
    ],
  }
  const swing: PlayerBarChoice = {
    key: 'swing',
    icon: AudioWaveform,
    label: t('swing.label'),
    info: t('swing.about'),
    options: SWING_FEELS.map((value) => ({
      value,
      label: t(`swing.${value}`),
      chosen: view.swing === value,
      pick: () => player.setSwing(value),
    })),
  }
  const fromMemory: PlayerBarChoice | null = memory && {
    key: 'memory',
    icon: EyeOff,
    label: t('memory.label'),
    info: t('memory.about'),
    options: [undefined, ...FROM_MEMORY].map((value) => ({
      value: value ?? 'off',
      label: t(`memory.${value ?? 'off'}`),
      chosen: memory.hidden === value,
      pick: () => memory.onHidden(value),
    })),
  }
  const training: PlayerBarChoice = {
    key: 'speed-training',
    icon: TrendingUp,
    label: t('settingsPage.speedStep'),
    info: t('speedTraining.about'),
    options: [false, true].map((on) => ({
      value: on ? 'on' : 'off',
      label: on ? t('speedTraining.by', { percent: speedStep }) : t('speedTraining.off'),
      chosen: view.speedTraining === on,
      pick: () => player.setSpeedTraining(on),
    })),
  }
  const between: PlayerBarChoice = {
    key: 'between',
    icon: Repeat,
    label: t('betweenRepeats.label'),
    info: t('betweenRepeats.about'),
    options: BETWEEN.map((value) => ({
      value,
      label: t(`betweenRepeats.${value}`),
      chosen: player.between === value,
      pick: () => player.setBetween(value),
    })),
  }
  const looped: PlayerBarChoice | null =
    loops.length > 0
      ? {
          key: 'loop',
          icon: ListRestart,
          label: t('loop'),
          info: t('playedLoops.about'),
          options: [
            {
              value: 'off',
              label: t('playedLoops.off'),
              chosen: !player.loop,
              pick: () => player.setLoop(null),
            },
            ...loops.map((loop) => ({
              value: loopParam(loop),
              label: loop.name,
              chosen: player.loop?.first === loop.first && player.loop.last === loop.last,
              pick: () => player.setLoop(loop),
            })),
          ],
        }
      : null
  const growing: PlayerBarChoice | null = growth && {
    key: 'growth',
    icon: ListPlus,
    label: t('growingLoop.label'),
    info: t('growingLoop.about'),
    options: [undefined, ...LOOP_GROWTHS].map((way) => ({
      value: way ?? 'off',
      label: t(`growingLoop.${way ?? 'off'}`),
      chosen: growth.way === way,
      pick: () => growth.onWay(way),
    })),
  }
  const ending: PlayerBarChoice | null = atTheEnd && {
    key: 'at-the-end',
    icon: ListEnd,
    label: t('atTheEnd.label'),
    options: [false, true].map((on) => ({
      value: on ? 'next' : 'stop',
      label: t(on ? 'nextSong.label' : 'atTheEnd.stop'),
      chosen: atTheEnd.on === on,
      pick: () => atTheEnd.set(on),
    })),
  }
  return [
    mode,
    ...(myPart ? [myPart] : []),
    ...(twoHands ? [hands] : []),
    ...(view.mode === 'listen' || view.mode === 'wait' ? [training] : []),
    ...(looped ? [looped] : []),
    ...(player.loop && view.mode === 'listen' ? [between] : []),
    ...(growing ? [growing] : []),
    ...(fromMemory ? [fromMemory] : []),
    ...(swings ? [swing] : []),
    ...(ending ? [ending] : []),
  ]
}
