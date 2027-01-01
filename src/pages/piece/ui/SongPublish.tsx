import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useLocale } from '@piano/ui/lib'
import { entryTitles, isCollectionPiece, type ChartPiece, type Piece } from '@/entities/piece'
import type { ContentDraft } from '@/features/edit-score'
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

export function OriginalPublish({
  piece,
  draft,
}: {
  piece: Piece
  draft: ContentDraft<ChartPiece>
}) {
  const { t } = useTranslation('editor')
  const toPublish = draft.value ?? piece
  const title = entryTitles(toPublish, useLocale()).primary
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
          <PieceCover entry={toPublish} size="small" />
          <span className="text-lg font-semibold text-balance">{title}</span>
        </div>
      }
    />
  )
}
