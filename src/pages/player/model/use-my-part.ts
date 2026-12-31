import { UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { playersOf, usePlayerNames, type LaidOut, type PlayerId } from '@/entities/piece'
import type { PlayerBarChoice } from '@/widgets/player'

const PIANO = 'piano'
const NONE = 'none'

export function useMyPart(
  music: LaidOut,
  mine: PlayerId | undefined,
  onMine: (player: PlayerId | undefined) => void,
): PlayerBarChoice | null {
  const { t } = useTranslation('player')
  const names = usePlayerNames(music)
  const players = playersOf(music)
  const written = players.filter((player) => player.id !== PIANO)
  if (written.length === 0) return null
  const own = written.some((player) => player.id === mine) ? mine : undefined
  const usual =
    written.length < players.length
      ? { value: PIANO, label: names.get(PIANO) ?? PIANO }
      : { value: NONE, label: t('parts.none') }
  return {
    key: 'part',
    icon: UserRound,
    label: t('parts.mine'),
    options: [
      { ...usual, chosen: own === undefined, pick: () => onMine(undefined) },
      ...written.map(({ id }) => ({
        value: id,
        label: names.get(id) ?? id,
        chosen: id === own,
        pick: () => onMine(id),
      })),
    ],
  }
}
