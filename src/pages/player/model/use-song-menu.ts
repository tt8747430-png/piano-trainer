import { Copy, Highlighter, Link2, Mic, Printer, Shuffle, SkipForward, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useStaffNames } from '@/entities/piece'
import { useExportItems, type useSongExport } from '@/features/files'
import type { SongAct, SongMenuPlace } from '@/widgets/player'
import type { PrintedSong } from './printed-song'
import type { NextSong } from './use-next-song'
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
  {
    files,
    recordings,
    share,
    duplicate,
    annotate,
    nextSong,
    toRandom,
  }: SongActions & {
    readonly nextSong: NextSong | null
    readonly toRandom: (() => void) | null
  },
  onPrint: () => void,
): { readonly bar: readonly SongAct[]; readonly phone: readonly SongMenuPlace[] } {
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
    icon: Mic,
    label: t('playerBar.recordings'),
    value: String(recordings.count),
    onSelect: recordings.open,
  }
  const marking = {
    key: 'annotations',
    icon: Highlighter,
    label: t('annotate.label'),
    onSelect: annotate,
  }
  const random = toRandom
    ? [{ key: 'random-place', icon: Shuffle, label: t('randomPlace'), onSelect: toRandom }]
    : []
  const next = nextSong
    ? [
        {
          key: 'next-song',
          icon: SkipForward,
          label: t('nextSong.label'),
          onSelect: nextSong.open,
        },
      ]
    : []
  return {
    bar: [
      ...next.map((each) => ({ ...each, group: 'song' })),
      { ...recorded, group: 'song' },
      ...(duplicate
        ? [
            {
              key: 'duplicate',
              icon: Copy,
              group: 'file',
              label: t('piece:settings.duplicate'),
              onSelect: duplicate,
            },
          ]
        : []),
      ...(share
        ? [
            {
              key: 'share',
              icon: Link2,
              group: 'file',
              label: t('songs:library.shareLink'),
              onSelect: share,
            },
          ]
        : []),
      {
        key: 'export',
        icon: Upload,
        group: 'file',
        label: t('songs:export.title'),
        items: exportItems,
      },
      { key: 'print', icon: Printer, group: 'file', label: t('print'), onSelect: onPrint },
      { ...marking, group: 'practice' },
      ...random.map((each) => ({ ...each, group: 'practice' })),
    ],
    phone: [
      ...next.map((each) => ({ ...each, value: nextSong?.title })),
      { ...recorded, opens: true },
      marking,
      ...random,
    ],
  }
}
