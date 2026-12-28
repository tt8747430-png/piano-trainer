import { CoverFields } from '@piano/ui/music'
import { Sheet, SheetContent, SheetTrigger } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { useLibrary, useLibraryStoreApi, PieceCover } from '@/entities/library'
import type { Piece } from '@/entities/piece'
import { setSongLook } from '@/features/manage-items'
import { cn } from '@piano/ui/lib'
import { Button } from '@piano/ui/primitives/button'

export function SongCoverPicker({ piece, className }: { piece: Piece; className?: string }) {
  const { t } = useTranslation('piece')
  const store = useLibraryStoreApi()
  const saved = useLibrary((state) => state.songLooks[piece.id])
  if (piece.kind === 'study')
    return <PieceCover entry={piece} size="page" label={t('cover')} className={className} />
  return (
    <div className={cn('relative w-fit shrink-0', className)}>
      <Sheet laptop="popover" width="w-96" align="end">
        <SheetTrigger
          render={
            <button
              type="button"
              aria-label={t('changeCover')}
              title={t('changeCover')}
              className="block rounded-control transition-opacity duration-quick ease-out hover:opacity-85 active:opacity-70 focus-visible:outline-offset-2"
            />
          }
        >
          <PieceCover entry={piece} size="head" />
        </SheetTrigger>
        <SheetContent title={t('cover')}>
          <div className="flex flex-col items-start gap-4">
            <CoverFields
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
        </SheetContent>
      </Sheet>
    </div>
  )
}
