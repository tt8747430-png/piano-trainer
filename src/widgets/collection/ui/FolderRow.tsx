import { barOf, useSettings } from '@/entities/settings'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import type { ShelvedFolder } from '@/entities/library'
import { useLongPress } from '@/shared/lib'
import { menuOf, MoreMenu, OpensMark, Row, swipeOf, type RowAction } from '@/shared/ui'
import { useFolderFace } from './use-folder-face'
import type { FolderHolds } from './use-holds-line'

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
  const face = useFolderFace(folder, holds)
  const press = useLongPress({ onLongPress: onSelect })
  return (
    <li className="min-w-0">
      <Row
        as="link"
        {...face}
        opens={false}
        trailing={<OpensMark className="pointer-fine:hidden" />}
        render={<Link to="/songs/folders/$folderId" params={{ folderId: folder.id }} />}
        press={press}
        swipe={{ leading: swipeOf(actions, leading), trailing: swipeOf(actions, trailing) }}
        controls={
          <MoreMenu
            on="row"
            label={t('library.moreOf', { name: face.title })}
            actions={menuOf(actions)}
            className="pointer-coarse:hidden"
          />
        }
      />
    </li>
  )
}
