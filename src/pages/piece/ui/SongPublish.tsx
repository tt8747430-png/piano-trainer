import { ItemPicture } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Music } from 'lucide-react'
import { isCollectionPiece, type ChartPiece, type Piece } from '@/entities/piece'
import { useOriginalDraft } from '@/features/edit-score'
import { DraftPublishScreen } from '@/widgets/document'
import { PublicLibraryForm, type PublishItem, type usePublish } from '@/features/share'
import { PieceCover } from '@/entities/library'
import { useSongByline } from '../model/use-song-byline'
import { pathTo } from '@/shared/lib'

export function SongPublish({
  piece,
  item,
  publishing,
}: {
  piece: Piece
  item: PublishItem
  publishing: ReturnType<typeof usePublish>
}) {
  const line = useSongByline(piece)
  return (
    <PublicLibraryForm
      item={{
        id: item.sourceId,
        kind: item.kind,
        title: item.title,
        meta: item.meta,
        opening: item.opening,
        openingHand: item.openingHand,
        mark: <PieceCover entry={piece} size="card" />,
        line,
      }}
      publishing={publishing}
    />
  )
}

export function OriginalPublish({ piece, title }: { piece: ChartPiece; title: string }) {
  const { t } = useTranslation('editor')
  const draft = useOriginalDraft(piece)
  return (
    <DraftPublishScreen
      kind="piece"
      id={piece.id}
      draft={draft}
      title={title}
      path={pathTo('/songs/$pieceId', { pieceId: piece.id })}
      view={<Link to="/songs/$pieceId" params={{ pieceId: piece.id }} />}
      unreadable={t('original.unreadable')}
      removable={!isCollectionPiece(piece.id)}
      preview={
        <div className="card flex min-h-16 items-center gap-3 p-2">
          <ItemPicture picture={{ kind: 'icon', icon: Music, paint: 'sand' }} size="small" />
          <span className="text-lg font-semibold text-balance">{title}</span>
        </div>
      }
    />
  )
}
