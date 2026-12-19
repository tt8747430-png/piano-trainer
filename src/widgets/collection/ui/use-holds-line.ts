import { useTranslation } from 'react-i18next'

export function useHoldsLine(holds: FolderHolds): string {
  const { t } = useTranslation('songs')
  const counted = [
    holds.folders > 0 ? t('playlist.playlistCount', { count: holds.folders }) : null,
    holds.songs > 0 ? t('playlist.songCount', { count: holds.songs }) : null,
    holds.learned ? t('playlist.learnedCount', { count: holds.learned }) : null,
  ].filter((part) => part !== null)
  return counted.length > 0 ? counted.join(' · ') : t('playlist.empty')
}

export interface FolderHolds {
  readonly folders: number
  readonly songs: number
  readonly learned?: number
}
