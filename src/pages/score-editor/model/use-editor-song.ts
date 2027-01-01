import {
  CircleStar,
  Copy,
  Globe,
  History,
  Link2,
  Mic,
  Printer,
  Trash2,
  Upload,
  type LucideIcon,
} from 'lucide-react'
import { createContext, use } from 'react'
import { useTranslation } from 'react-i18next'
import type { SearchedItem } from '@piano/ui'
import { TAKES_PAGE, useScoreEditorContext, type DraftAct } from '@/features/edit-score'
import { useExportItems, useSongFiles } from '@/features/files'
import { useDuplicateSong } from '@/features/manage-items'
import { songToShare, useShareSong } from '@/features/share'
import { useRepertoire, useSongsRepository, type Piece } from '@/entities/piece'
import { selectTakesOf, useTakes } from '@/entities/take'
import { useFoundActs, type SongAct } from '@/widgets/player'
import { useSongHistory } from '@/widgets/score-view'
import type { EditorDraft } from './editor-draft'

export interface EditorSong {
  readonly piece: Piece | undefined
  readonly acts: readonly SongAct[]
  readonly history: ReturnType<typeof useSongHistory>
  readonly found: readonly SearchedItem[]
}

export const DRAFT_ICONS: Readonly<Record<DraftAct['key'], LucideIcon>> = {
  publish: Globe,
  history: History,
  discard: Trash2,
}

export const EditorSongContext = createContext<EditorSong | null>(null)

export function useEditorSong(): EditorSong {
  const song = use(EditorSongContext)
  if (!song) throw new Error('useEditorSong was called outside <EditorSongProvider>')
  return song
}

export function useSongActs({
  draft,
  onPrint,
}: {
  draft: EditorDraft | undefined
  onPrint: () => void
}): EditorSong {
  const { t } = useTranslation(['player', 'songs', 'piece'])
  const { meta, takes, view } = useScoreEditorContext()
  const piece = useRepertoire().piece(meta.id)
  const history = useSongHistory(meta.id, meta.title)
  const count = useTakes((state) => selectTakesOf(state, takes.pieceId).length)
  const shareSong = useShareSong()
  const songs = useSongsRepository()
  const songFiles = useSongFiles()
  const exportItemsOf = useExportItems()
  const sharing = piece ? songToShare(songs, piece, meta.title, undefined) : null
  const duplicate = useDuplicateSong(piece, meta.title)
  const acts: SongAct[] = [
    {
      key: 'credits',
      icon: CircleStar,
      group: 'song',
      label: t('playerBar.credits'),
      onSelect: () => view.setCredits('score'),
    },
    {
      key: 'recordings',
      icon: Mic,
      group: 'song',
      label: t('playerBar.recordings'),
      value: String(count),
      onSelect: () => takes.show(TAKES_PAGE),
    },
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
    ...(sharing
      ? [
          {
            key: 'share',
            icon: Link2,
            group: 'file',
            label: t('songs:library.shareLink'),
            onSelect: () => shareSong(sharing),
          },
        ]
      : []),
    ...(piece
      ? [
          {
            key: 'export',
            icon: Upload,
            group: 'file',
            label: t('songs:export.title'),
            items: exportItemsOf(songFiles(piece)),
          },
        ]
      : []),
    { key: 'print', icon: Printer, group: 'file', label: t('print'), onSelect: onPrint },
    ...(draft?.acts ?? []).map((act) => ({
      key: act.key,
      icon: DRAFT_ICONS[act.key],
      group: act.destructive ? 'loss' : 'draft',
      label: act.label,
      destructive: act.destructive,
      onSelect: act.onSelect,
    })),
  ]
  return {
    piece,
    acts,
    history,
    found: useFoundActs(acts, history),
  }
}
