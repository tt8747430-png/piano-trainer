import { AudioWaveform, Hand, Hourglass } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PlayerBarChoice, PracticePlayer, PracticeView } from '@/widgets/player'
import { SWING_FEELS } from '@/shared/lib/schedule'
import { HANDS } from '@piano/music'

export function usePaceChoices(
  player: PracticePlayer,
  view: PracticeView,
  {
    myPart,
    twoHands,
    swings,
  }: { myPart: PlayerBarChoice | null; twoHands: boolean; swings: boolean },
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
  return [
    mode,
    ...(myPart ? [myPart] : []),
    ...(twoHands ? [hands] : []),
    ...(swings ? [swing] : []),
  ]
}
