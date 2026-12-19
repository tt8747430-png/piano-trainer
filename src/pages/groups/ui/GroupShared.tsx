import { Link } from '@tanstack/react-router'
import { FolderPlus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  FOLDER_PICTURE_ICONS,
  useFolderName,
  useLibraryLayout,
  type ShelvedFolder,
} from '@/entities/library'
import { groupTile, ShareFolderSheet, useFolderShare } from '@/features/share'
import type { LearnerGroup, SharedFolder } from '@/shared/api/groups'
import { Group, Row, Sheet, SheetContent } from '@/shared/ui'

export function GroupShared({
  group,
  shared,
  onChanged,
}: {
  group: LearnerGroup
  shared: readonly SharedFolder[]
  onChanged: () => void
}) {
  const { t } = useTranslation('songs')
  const [choosing, setChoosing] = useState(false)
  const [sharing, setSharing] = useState<ShelvedFolder | null>(null)
  const shareOf = useFolderShare()
  return (
    <Group title={t('groups.sharedHere')}>
      {shared.length === 0 ? (
        <p className="px-4 py-3 text-pretty text-muted-foreground">{t('groups.nothingShared')}</p>
      ) : (
        shared.map((folder) => (
          <Row
            key={folder.id}
            as="link"
            {...groupTile(folder)}
            title={folder.name}
            detail={[
              t(folder.canEdit ? 'groups.mayEdit' : 'groups.viewOnly'),
              t('playlist.songCount', { count: folder.songs.length }),
              folder.mine
                ? t('groups.yours', { group: group.name })
                : t('groups.sharedBy', { name: folder.ownerName, group: group.name }),
            ].join(' · ')}
            render={<Link to="/songs/shared-folders/$sharedId" params={{ sharedId: folder.id }} />}
          />
        ))
      )}
      <Row
        icon={FolderPlus}
        paint="grass"
        title={t('groups.sharePlaylist')}
        onClick={() => setChoosing(true)}
      />
      <ChooseFolderSheet
        open={choosing}
        onOpenChange={setChoosing}
        onChoose={(folder) => {
          setChoosing(false)
          setSharing(folder)
        }}
      />
      {sharing ? (
        <ShareFolderSheet
          open
          onOpenChange={(open) => {
            if (open) return
            setSharing(null)
            onChanged()
          }}
          folder={shareOf(sharing)}
        />
      ) : null}
    </Group>
  )
}

function ChooseFolderSheet({
  open,
  onOpenChange,
  onChoose,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onChoose: (folder: ShelvedFolder) => void
}) {
  const { t } = useTranslation('songs')
  const { folders } = useLibraryLayout()
  const nameOf = useFolderName()
  return (
    <Sheet at={{}} open={open} onOpenChange={onOpenChange}>
      <SheetContent title={t('groups.choosePlaylist')}>
        {folders.length === 0 ? (
          <p className="text-pretty text-muted-foreground">{t('groups.noPlaylists')}</p>
        ) : (
          <Group>
            {folders.map((folder) => (
              <Row
                key={folder.id}
                icon={FOLDER_PICTURE_ICONS[folder.look.picture]}
                paint={folder.look.paint}
                title={nameOf(folder)}
                detail={t('playlist.songCount', { count: folder.items.length })}
                onClick={() => onChoose(folder)}
              />
            ))}
          </Group>
        )}
      </SheetContent>
    </Sheet>
  )
}
