import {
  ScreenHeader,
  useSelectMode,
  type MenuAction,
  type EditAction,
  ActionMenu,
  Button,
} from '@piano/ui'
import { useNavigate } from '@tanstack/react-router'
import { Archive, CircleCheck, Pencil, Trash2, Users } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName, useLibraryLayout, type ShelvedPlaylist } from '@/entities/library'
import { SharePlaylistSheet, usePlaylistShare } from '@/features/share'
import { useMediaQuery, LAPTOP, useUp } from '@piano/ui/lib'
import type { LibraryPage } from '../model/use-library-page'
import { SelectAll } from './SelectAll'
import { useLeavePlaylist } from '../model/use-leave-playlist'

export function LibraryHeader({
  page,
  playlist,
  all = false,
  edit,
  search,
  count,
  create,
}: {
  page: LibraryPage
  playlist: ShelvedPlaylist | null
  all?: 'all' | 'favourites' | false
  edit?: EditAction
  search?: ReactNode
  count?: string | undefined
  create?: ReactNode
}) {
  const laptop = useMediaQuery(LAPTOP)
  const { t } = useTranslation('songs')
  const nameOf = usePlaylistName()
  const { playlists, archive, trash } = useLibraryLayout()
  const navigate = useNavigate()
  const { select } = page
  useSelectMode(select.on, select.exit)
  const up = useUp()
  const leavePlaylist = useLeavePlaylist()
  const shareOf = usePlaylistShare()
  const [sharing, setSharing] = useState(false)
  const chooses = page.view.songs.length > 0 || page.view.playlists.length > 0
  const noneFound = page.view.filtering && !chooses ? t('select.noneFound') : undefined
  const selectButton = select.on ? (
    <Button tone="outline" onClick={select.exit}>
      {t('select.cancel')}
    </Button>
  ) : chooses || noneFound ? (
    <Button
      tone="outline"
      onClick={() => select.start()}
      {...(noneFound ? { reason: noneFound } : {})}
    >
      {t('select.start')}
    </Button>
  ) : null
  const selecting: readonly MenuAction[] = [
    {
      key: 'select',
      label: t('select.start'),
      icon: CircleCheck,
      hidden: !chooses && !noneFound,
      unavailable: noneFound,
      onSelect: () => select.start(),
    },
  ]
  const chosenTitle =
    select.count > 0 ? t('select.count', { count: select.count }) : t('shelf.selectTitle')
  if (select.on)
    return laptop ? (
      <ScreenHeader
        title={chosenTitle}
        tools={
          <>
            {chooses ? <SelectAll select={select} /> : null}
            {selectButton}
          </>
        }
        search={search}
      />
    ) : (
      <ScreenHeader title={chosenTitle} tools={selectButton} />
    )
  if (all) {
    const shelves: readonly MenuAction[] = [
      {
        key: 'archive',
        label: t('archive.title'),
        icon: Archive,
        value: String(archive.length),
        onSelect: () => void navigate({ to: '/songs/archive' }),
      },
      {
        key: 'trash',
        label: t('trash.title'),
        icon: Trash2,
        value: String(trash.length),
        onSelect: () => void navigate({ to: '/songs/trash' }),
      },
    ]
    const title = all === 'favourites' ? t('places.favourites') : t(laptop ? 'title' : 'all.title')
    const back = { label: t('playlist.up', { name: t('title') }), onClick: up }
    return laptop ? (
      <ScreenHeader
        title={title}
        back={all === 'favourites' ? back : undefined}
        count={count}
        tools={
          <>
            <ActionMenu actions={all === 'all' ? [...selecting, ...shelves] : selecting} />
            {create}
          </>
        }
        search={search}
      />
    ) : (
      <ScreenHeader
        title={title}
        back={back}
        tools={
          <>
            {selectButton}
            {create}
          </>
        }
      />
    )
  }
  if (!playlist) return null
  const name = nameOf(playlist)
  const above = playlist.parent ? playlists.find((each) => each.id === playlist.parent) : undefined
  const back = {
    label: t('playlist.up', { name: above ? nameOf(above) : t('title') }),
    onClick: up,
  }
  const leave = () => leavePlaylist(playlist.id, above?.id ?? null)
  const actions: (MenuAction | false)[] = [
    ...selecting,
    edit !== undefined && {
      key: 'edit',
      label: t('playlist.edit'),
      icon: Pencil,
      onSelect: edit.onEdit,
    },
    { key: 'share', label: t('groups.share'), icon: Users, onSelect: () => setSharing(true) },
    page.mayOnPlaylist('archivePlaylist', playlist) && {
      key: 'archive',
      label: t('playlist.archive'),
      icon: Archive,
      onSelect: () => {
        page.acts.archivePlaylist(playlist)
        void leave()
      },
    },
    page.mayOnPlaylist('deletePlaylist', playlist) && {
      key: 'delete',
      label: t('playlist.delete'),
      icon: Trash2,
      destructive: true,
      onSelect: () => page.deletePlaylist(playlist),
    },
  ]
  const more = edit?.editing ? null : (
    <ActionMenu
      label={t('playlist.more', { name })}
      actions={actions.filter((action): action is MenuAction => action !== false)}
    />
  )
  return (
    <>
      {laptop ? (
        <ScreenHeader
          title={name}
          back={back}
          count={count}
          tools={
            edit?.editing ? (
              <Button tone="outline" onClick={edit.onDone}>
                {t('select.done')}
              </Button>
            ) : (
              <>
                {more}
                {create}
              </>
            )
          }
          search={search}
        />
      ) : (
        <ScreenHeader
          title={name}
          back={back}
          tools={
            edit?.editing ? null : (
              <>
                {more}
                {create}
              </>
            )
          }
          edit={edit?.editing ? edit : undefined}
        />
      )}
      <SharePlaylistSheet open={sharing} onOpenChange={setSharing} playlist={shareOf(playlist)} />
    </>
  )
}
