import { ItemPicture } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { FolderPlus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  PlaylistCover,
  usePlaylistName,
  useLibraryLayout,
  type ShelvedPlaylist,
} from '@/entities/library'
import { SharedPlaylistCover, SharePlaylistSheet, usePlaylistShare } from '@/features/share'
import type { SharedPlaylist } from '@/shared/api/groups'
import { Group, Row, Sheet } from '@piano/ui'
import { useSharer } from '../model/use-sharer'

export function GroupShared({
  shared,
  onChanged,
}: {
  shared: readonly SharedPlaylist[]
  onChanged: () => void
}) {
  const { t } = useTranslation('songs')
  const [choosing, setChoosing] = useState(false)
  const [sharing, setSharing] = useState<ShelvedPlaylist | null>(null)
  const shareOf = usePlaylistShare()
  const sharer = useSharer()
  return (
    <Group title={t('groups.sharedHere')}>
      {shared.length === 0 ? (
        <p className="px-4 py-3 text-pretty text-muted-foreground">{t('groups.nothingShared')}</p>
      ) : (
        shared.map((playlist) => (
          <Row
            key={playlist.id}
            as="link"
            lead={<SharedPlaylistCover playlist={playlist} size="row" />}
            title={playlist.name}
            detail={[
              t('playlist.songCount', { count: playlist.songs.length }),
              sharer(playlist),
              t(playlist.canEdit ? 'groups.mayEdit' : 'groups.viewOnly'),
            ].join(' · ')}
            render={
              <Link to="/songs/shared-playlists/$sharedId" params={{ sharedId: playlist.id }} />
            }
          />
        ))
      )}
      <Row
        lead={
          <ItemPicture picture={{ kind: 'icon', icon: FolderPlus, paint: 'grass' }} size="row" />
        }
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
    <Sheet
      laptop="popover"
      open={open}
      onOpenChange={onOpenChange}
      title={t('groups.choosePlaylist')}
    >
      {playlists.length === 0 ? (
        <p className="text-pretty text-muted-foreground">{t('groups.noPlaylists')}</p>
      ) : (
        <Group>
          {playlists.map((playlist) => (
            <Row
              key={playlist.id}
              lead={<PlaylistCover playlist={playlist} size="row" />}
              title={nameOf(playlist)}
              detail={t('playlist.songCount', { count: playlist.items.length })}
              onClick={() => onChoose(playlist)}
            />
          ))}
        </Group>
      )}
    </Sheet>
  )
}
