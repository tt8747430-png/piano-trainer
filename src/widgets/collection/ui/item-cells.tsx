import { ItemPicture } from '@piano/ui/music'
import { unbroken } from '@piano/ui/lib'
import type { LibraryItem } from '@/features/manage-items'

export function ItemName({ item }: { item: LibraryItem }) {
  return (
    <>
      <ItemPicture picture={item.picture} size="row" />
      <span className="line-clamp-3 min-w-0 text-sm/tight font-semibold wrap-break-word text-foreground">
        {unbroken(item.name)}
      </span>
    </>
  )
}

export function ItemSecond({ item }: { item: LibraryItem }) {
  return (
    <span className="line-clamp-2 wrap-break-word">
      {unbroken(item.extra ?? item.detail ?? '')}
    </span>
  )
}
