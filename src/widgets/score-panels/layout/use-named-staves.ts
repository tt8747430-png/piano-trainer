import { useTranslation } from 'react-i18next'
import { playerStaves } from '@/entities/piece'
import { useLayoutEdit } from './layout-edit'

export function useNamedStaves() {
  const { t } = useTranslation('editor')
  const { players, nameOf } = useLayoutEdit()
  return players.flatMap((player) =>
    playerStaves(player).map((staff, at, all) => ({
      staff,
      name:
        all.length === 1
          ? nameOf(player.id)
          : t('layout.staffPart', { player: nameOf(player.id), n: at + 1 }),
    })),
  )
}
