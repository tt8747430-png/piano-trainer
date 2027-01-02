import { useTranslation } from 'react-i18next'
import type { SharedPlaylist } from '@/shared/api/groups'

export function useSharer(): (playlist: SharedPlaylist) => string {
  const { t } = useTranslation('songs')
  return ({ mine, ownerName }) => {
    if (mine) return t('groups.yours')
    const name = ownerName.trim()
    return name ? t('groups.sharedBy', { name }) : t('groups.sharedByMember')
  }
}
