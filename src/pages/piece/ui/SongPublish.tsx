import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Music } from 'lucide-react'
import { PIECES, type ChartPiece, type Piece } from '@/entities/piece'
import { useOriginalDraft } from '@/features/edit-score'
import { DraftPublishScreen } from '@/widgets/document'
import { PublishScreen, type PublishItem, type usePublish } from '@/features/share'
import { TileMark } from '@/shared/ui'
import { PieceMark } from '@/entities/library'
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
    <PublishScreen
      item={{
        id: item.sourceId,
        kind: item.kind,
        title: item.title,
        meta: item.meta,
        mark: (
          <span className="block shrink-0 [&_[data-slot=row-tile]]:size-16 [&_[data-slot=row-tile]]:rounded-thumb">
            <PieceMark entry={piece} />
          </span>
        ),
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
      removable={!PIECES.some((each) => each.id === piece.id)}
      preview={
        <div className="card flex min-h-16 items-center gap-3 p-2">
          <TileMark icon={Music} paint="sand" />
          <span className="text-lg font-semibold text-balance">{title}</span>
        </div>
      }
    />
  )
}
