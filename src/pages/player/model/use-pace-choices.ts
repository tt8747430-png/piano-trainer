import { AudioWaveform, EyeOff, Hand, Hourglass } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PlayerBarChoice, PracticePlayer, PracticeView } from '@/widgets/player'
import { SWING_FEELS } from '@/shared/lib/schedule'
import { HANDS } from '@piano/music'
import { FROM_MEMORY, type FromMemory } from './from-memory'

export interface MemoryChoice {
  readonly hidden: FromMemory | undefined
  readonly onHidden: (hidden: FromMemory | undefined) => void
}

export function usePaceChoices(
  player: PracticePlayer,
  view: PracticeView,
  {
    myPart,
    twoHands,
    swings,
    memory,
  }: {
    myPart: PlayerBarChoice | null
    twoHands: boolean
    swings: boolean
    memory: MemoryChoice | null
  },
): readonly PlayerBarChoice[] {
  const { t } = useTranslation(['player', 'common'])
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
    options: HANDS.map((value) => ({
      value,
      label: t(`common:hands.${value}`),
      chosen: view.hands === value,
      pick: () => player.setHands(value),
    })),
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
  return [
    mode,
    ...(myPart ? [myPart] : []),
    ...(twoHands ? [hands] : []),
    ...(fromMemory ? [fromMemory] : []),
    ...(swings ? [swing] : []),
  ]
}
