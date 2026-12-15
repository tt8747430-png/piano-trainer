import { barOf, useSettings } from '@/entities/settings'
import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useFolderName, type ShelvedFolder } from '@/entities/library'
import { cn, useLongPress } from '@/shared/lib'
import {
  menuOf,
  MoreMenu,
  POINTER_ONLY,
  ROW_BODY,
  ROW_FLAT,
  ROW_LIBRARY_FACE,
  swipeOf,
  SwipeRow,
  type RowAction,
} from '@/shared/ui'
import { FolderFace, type FolderHolds } from './FolderFace'

export function FolderRow({
  folder,
  holds,
  actions,
  onSelect,
}: {
  folder: ShelvedFolder
  holds: FolderHolds
  actions: readonly RowAction[]
  onSelect: () => void
}) {
  const { t } = useTranslation('common')
  const leading = useSettings((state) => barOf(state.bars, 'swipe.folders.leading'))
  const trailing = useSettings((state) => barOf(state.bars, 'swipe.folders.trailing'))
  const nameOf = useFolderName()
  const press = useLongPress({ onLongPress: onSelect })
  return (
    <li className="min-w-0">
      <SwipeRow
        leading={swipeOf(actions, leading)}
        trailing={swipeOf(actions, trailing)}
        className="h-full"
      >
        <div className={cn(ROW_FLAT, 'has-[>a:hover]:bg-muted')}>
          <Link
            to="/songs/folders/$folderId"
            params={{ folderId: folder.id }}
            className={cn(ROW_BODY, ROW_LIBRARY_FACE)}
            {...press}
          >
            <FolderFace folder={folder} holds={holds} />
            <ChevronRight
              aria-hidden
              className="mr-3 size-5 shrink-0 text-muted-foreground pointer-fine:hidden"
            />
          </Link>
          <MoreMenu
            on="row"
            label={t('library.moreOf', { name: nameOf(folder) })}
            actions={menuOf(actions)}
            className={POINTER_ONLY}
          />
        </div>
      </SwipeRow>
    </li>
  )
}
