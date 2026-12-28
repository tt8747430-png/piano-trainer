import { Highlighter, Mic } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useStaffNames } from '@/entities/piece'
import { useExportItems, type useSongExport } from '@/features/files'
import type { SongMenuPlace } from '@/widgets/player'
import type { MenuItem } from '@piano/ui'
import type { PrintedSong } from './printed-song'
import { usePlayerFiles } from './use-player-files'

export interface SongActions {
  readonly files: ReturnType<typeof useSongExport>
  readonly recordings: { readonly count: number; readonly open: () => void }
  readonly edit: () => void
  readonly share: (() => void) | undefined
  readonly duplicate: (() => void) | undefined
  readonly annotate: () => void
}

export function useSongMenu(
  { title, performance, staves, piano }: PrintedSong,
  tempo: number,
  { files, recordings, share, duplicate, annotate }: SongActions,
  onPrint: () => void,
): { readonly bar: readonly MenuItem[]; readonly phone: readonly SongMenuPlace[] } {
  const { t } = useTranslation(['player', 'songs', 'piece'])
  const exportItems = useExportItems()(
    usePlayerFiles({
      music: { performance, title, tempo },
      staves: useStaffNames(staves),
      piano,
      song: files,
    }),
  )
  const recorded = {
    key: 'recordings',
    label: t('playerBar.recordings'),
    value: String(recordings.count),
    onSelect: recordings.open,
  }
  const marking = { key: 'annotations', label: t('annotate.label'), onSelect: annotate }
  return {
    bar: [
      { ...recorded, group: 'song' },
      ...(duplicate
        ? [
            {
              key: 'duplicate',
              group: 'file',
              label: t('piece:settings.duplicate'),
              onSelect: duplicate,
            },
          ]
        : []),
      ...(share
        ? [{ key: 'share', group: 'file', label: t('songs:library.shareLink'), onSelect: share }]
        : []),
      { key: 'export', group: 'file', label: t('songs:export.title'), items: exportItems },
      { key: 'print', group: 'file', label: t('print'), onSelect: onPrint },
      { ...marking, group: 'practice' },
    ],
    phone: [
      { ...recorded, icon: Mic, opens: true },
      { ...marking, icon: Highlighter },
    ],
  }
}
