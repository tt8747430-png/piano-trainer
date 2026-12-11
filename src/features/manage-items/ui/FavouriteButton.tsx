import { Heart } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { selectIsFavourite, useLibrary, useLibraryStoreApi } from '@/entities/library'
import type { PieceId } from '@/entities/piece'
import { RoundButton } from '@/shared/ui'
import { toggleFavourite } from '../toggle-favourite'

export function FavouriteButton({ piece, className }: { piece: PieceId; className?: string }) {
  const { t } = useTranslation(['songs', 'common'])
  const store = useLibraryStoreApi()
  const favourite = useLibrary(selectIsFavourite(piece))
  return (
    <RoundButton
      label={t(favourite ? 'common:library.unfavourite' : 'common:library.favourite')}
      icon={Heart}
      aria-pressed={favourite}
      onClick={() => toggleFavourite(store, piece)}
      className={cn('aria-pressed:text-heart aria-pressed:[&_svg]:fill-current', className)}
    />
  )
}
