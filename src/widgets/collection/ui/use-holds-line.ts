import { useTranslation } from 'react-i18next'

export function useHoldsLine(holds: PlaylistHolds): string {
  const { t } = useTranslation('songs')
  const counted = [
    holds.playlists > 0 ? t('playlist.playlistCount', { count: holds.playlists }) : null,
    holds.songs > 0 ? t('playlist.songCount', { count: holds.songs }) : null,
    holds.learned ? t('playlist.learnedCount', { count: holds.learned }) : null,
  ].filter((part) => part !== null)
  return counted.length > 0 ? counted.join(' · ') : t('playlist.empty')
}

export interface PlaylistHolds {
  readonly playlists: number
  readonly songs: number
  readonly learned?: number
}
