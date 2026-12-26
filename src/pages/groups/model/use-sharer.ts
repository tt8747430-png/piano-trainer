import { useTranslation } from 'react-i18next'
import type { SharedPlaylist } from '@/shared/api/groups'

export function useSharer(): (playlist: SharedPlaylist, group: string) => string {
  const { t } = useTranslation('songs')
  return ({ mine, ownerName }, group) => {
    if (mine) return t('groups.yours', { group })
    const name = ownerName.trim()
    return name ? t('groups.sharedBy', { name, group }) : t('groups.sharedByMember', { group })
  }
}
