import { LookFields } from '@piano/ui/music'
import { PropertyPicker } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { useLibrary, useLibraryStoreApi, PieceMark } from '@/entities/library'
import type { Piece } from '@/entities/piece'
import { setSongLook } from '@/features/manage-items'
import { cn } from '@piano/ui/lib'
import { Button } from '@piano/ui/primitives/button'
import { PieceCover } from '@/widgets/item-head'

export function SongCoverPicker({ piece, className }: { piece: Piece; className?: string }) {
  const { t } = useTranslation('piece')
  const store = useLibraryStoreApi()
  const saved = useLibrary((state) => state.songLooks[piece.id])
  if (piece.kind === 'study') return <PieceCover entry={piece} className={className} />
  return (
    <div className={cn('relative w-fit shrink-0', className)}>
      <PropertyPicker
        title={t('cover')}
        trigger={(props) => (
          <button
            type="button"
            {...props}
            aria-label={t('changeCover')}
            title={t('changeCover')}
            className="block rounded-inner transition-transform duration-quick ease-out active:scale-[0.98] focus-visible:outline-offset-2 [&_[data-slot=row-tile]]:size-16 [&_[data-slot=row-tile]]:rounded-inner"
          >
            <PieceMark entry={piece} />
          </button>
        )}
      >
        {() => (
          <div className="flex flex-col items-start gap-4">
            <LookFields
              look={saved ?? { picture: 'music', paint: 'yellow' }}
              onChange={(next) => setSongLook(store, piece.id, next)}
            />
            {saved ? (
              <Button
                variant="link"
                className="h-auto min-h-11 px-0 text-destructive"
                onClick={() => setSongLook(store, piece.id, null)}
              >
                {t('removeCover')}
              </Button>
            ) : null}
          </div>
        )}
      </PropertyPicker>
    </div>
  )
}
