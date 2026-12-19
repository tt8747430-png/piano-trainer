import { Link } from '@tanstack/react-router'
import { FolderPlus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  COVER_PICTURE_ICONS,
  usePlaylistName,
  useLibraryLayout,
  type ShelvedPlaylist,
} from '@/entities/library'
import { groupTile, SharePlaylistSheet, usePlaylistShare } from '@/features/share'
import type { LearnerGroup, SharedPlaylist } from '@/shared/api/groups'
import { Group, Row, Sheet, SheetContent } from '@/shared/ui'

export function GroupShared({
  group,
  shared,
  onChanged,
}: {
  group: LearnerGroup
  shared: readonly SharedPlaylist[]
  onChanged: () => void
}) {
  const { t } = useTranslation('songs')
  const [choosing, setChoosing] = useState(false)
  const [sharing, setSharing] = useState<ShelvedPlaylist | null>(null)
  const shareOf = usePlaylistShare()
  return (
    <Group title={t('groups.sharedHere')}>
      {shared.length === 0 ? (
        <p className="px-4 py-3 text-pretty text-muted-foreground">{t('groups.nothingShared')}</p>
      ) : (
        shared.map((playlist) => (
          <Row
            key={playlist.id}
            as="link"
            {...groupTile(playlist)}
            title={playlist.name}
            detail={[
              t(playlist.canEdit ? 'groups.mayEdit' : 'groups.viewOnly'),
              t('playlist.songCount', { count: playlist.songs.length }),
              playlist.mine
                ? t('groups.yours', { group: group.name })
                : t('groups.sharedBy', { name: playlist.ownerName, group: group.name }),
            ].join(' · ')}
            render={
              <Link to="/songs/shared-playlists/$sharedId" params={{ sharedId: playlist.id }} />
            }
          />
        ))
      )}
      <Row
        icon={FolderPlus}
        paint="grass"
        title={t('groups.sharePlaylist')}
        onClick={() => setChoosing(true)}
      />
      <ChoosePlaylistSheet
        open={choosing}
        onOpenChange={setChoosing}
        onChoose={(playlist) => {
          setChoosing(false)
          setSharing(playlist)
        }}
      />
      {sharing ? (
        <SharePlaylistSheet
          open
          onOpenChange={(open) => {
            if (open) return
            setSharing(null)
            onChanged()
          }}
          playlist={shareOf(sharing)}
        />
      ) : null}
    </Group>
  )
}

function ChoosePlaylistSheet({
  open,
  onOpenChange,
  onChoose,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onChoose: (playlist: ShelvedPlaylist) => void
}) {
  const { t } = useTranslation('songs')
  const { playlists } = useLibraryLayout()
  const nameOf = usePlaylistName()
  return (
    <Sheet at={{}} open={open} onOpenChange={onOpenChange}>
      <SheetContent title={t('groups.choosePlaylist')}>
        {playlists.length === 0 ? (
          <p className="text-pretty text-muted-foreground">{t('groups.noPlaylists')}</p>
        ) : (
          <Group>
            {playlists.map((playlist) => (
              <Row
                key={playlist.id}
                icon={COVER_PICTURE_ICONS[playlist.look.picture]}
                paint={playlist.look.paint}
                title={nameOf(playlist)}
                detail={t('playlist.songCount', { count: playlist.items.length })}
                onClick={() => onChoose(playlist)}
              />
            ))}
          </Group>
        )}
      </SheetContent>
    </Sheet>
  )
}
