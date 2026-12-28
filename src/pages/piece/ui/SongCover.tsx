import {
  COVER_PICTURE_ICONS,
  COVER_PICTURES,
  type CoverLook,
  useCoverColours,
} from '@piano/ui/music'
import { Button, Choice, ColourChoice, Field, Sheet, SheetContent, SheetTrigger } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { useLibrary, useLibraryStoreApi, PieceCover } from '@/entities/library'
import type { Piece } from '@/entities/piece'
import { setSongLook } from '@/features/manage-items'
import { cn } from '@piano/ui/lib'

const FIRST_LOOK: CoverLook = { picture: 'music', paint: 'yellow' }

export function SongCoverPicker({ piece, className }: { piece: Piece; className?: string }) {
  const { t } = useTranslation(['piece', 'songs'])
  const store = useLibraryStoreApi()
  const saved = useLibrary((state) => state.songLooks[piece.id])
  const colours = useCoverColours()
  const look = saved ?? FIRST_LOOK
  const setLook = (next: CoverLook) => setSongLook(store, piece.id, next)
  if (piece.kind === 'study') return <PieceCover entry={piece} size="card" className={className} />
  return (
    <div className={cn('relative w-fit shrink-0', className)}>
      <Sheet laptop="popover" width="w-96" align="end">
        <SheetTrigger
          render={
            <button
              type="button"
              aria-label={t('piece:changeCover')}
              title={t('piece:changeCover')}
              className="block rounded-control transition-opacity duration-quick ease-out hover:opacity-85 active:opacity-70 focus-visible:outline-offset-2"
            />
          }
        >
          <PieceCover entry={piece} size="card" />
        </SheetTrigger>
        <SheetContent title={t('piece:cover')}>
          <div className="flex flex-col items-start gap-4">
            <Field label={t('songs:playlist.picture')}>
              <Choice
                look="tiles"
                columns={6}
                label={t('songs:playlist.picture')}
                value={look.picture}
                options={COVER_PICTURES.map((picture) => ({
                  value: picture,
                  label: t(`songs:playlist.pictures.${picture}`),
                }))}
                tile={({ value }) => {
                  const Icon = COVER_PICTURE_ICONS[value]
                  return (
                    <span className="grid h-11 place-items-center">
                      <Icon aria-hidden className="size-5" />
                    </span>
                  )
                }}
                onChange={(picture) => setLook({ ...look, picture })}
              />
            </Field>
            <Field label={colours.label}>
              <ColourChoice
                {...colours}
                value={look.paint}
                onChange={(paint) => setLook({ ...look, paint })}
              />
            </Field>
            {saved ? (
              <Button
                tone="destructive-ghost"
                className="-ms-4"
                onClick={() => setSongLook(store, piece.id, null)}
              >
                {t('piece:removeCover')}
              </Button>
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
