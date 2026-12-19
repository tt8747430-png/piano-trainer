import { Archive, Palette, PencilLine, Users } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useFolderName, useLibraryLayout, type ShelvedFolder } from '@/entities/library'
import { ShareFolderSheet, useFolderShare } from '@/features/share'
import { useMediaQuery, useUp, LAPTOP } from '@/shared/lib'
import { BackButton, MoreMenu, ScreenHeader, type EditAction, type MenuAction } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { PlaceBar } from '@/widgets/collection'
import type { LibraryPage } from '../model/use-library-page'
import { useLeaveFolder } from '../model/use-leave-folder'

export function LibraryHeader({
  page,
  folder,
  all = false,
  edit,
  search,
  count,
}: {
  page: LibraryPage
  folder: ShelvedFolder | null
  all?: 'all' | 'favourites' | false
  edit?: EditAction
  search?: ReactNode
  count?: string | undefined
}) {
  const laptop = useMediaQuery(LAPTOP)
  const { t } = useTranslation('songs')
  const nameOf = useFolderName()
  const { folders } = useLibraryLayout()
  const { select } = page
  const up = useUp()
  const leaveFolder = useLeaveFolder()
  const shareOf = useFolderShare()
  const [sharing, setSharing] = useState(false)
  const chooses = page.view.shown > 0 || page.view.folders.length > 0
  const selectButton = select.on ? (
    <Button variant="bar" onClick={select.exit}>
      {t('select.cancel')}
    </Button>
  ) : chooses ? (
    <Button variant="bar" onClick={() => select.start()}>
      {t('select.start')}
    </Button>
  ) : null
  const chosenTitle = t('select.count', { count: select.count })
  if (select.on)
    return laptop ? (
      <PlaceBar title={chosenTitle} acts={selectButton} search={search} />
    ) : (
      <ScreenHeader title={chosenTitle} tools={selectButton} />
    )
  if (all) {
    const title = all === 'favourites' ? t('places.favourites') : t('all.title')
    return laptop ? (
      <PlaceBar title={title} count={count} acts={selectButton} search={search} />
    ) : (
      <ScreenHeader
        title={title}
        back={<BackButton label={t('playlist.up', { name: t('title') })} onClick={up} />}
        tools={selectButton}
      />
    )
  }
  if (!folder) return null
  const name = nameOf(folder)
  const above = folder.parent ? folders.find((each) => each.id === folder.parent) : undefined
  const leave = () => leaveFolder(folder.id, above)
  const actions: (MenuAction | false)[] = [
    edit !== undefined && {
      key: 'rename',
      label: t('playlist.rename'),
      icon: PencilLine,
      onSelect: edit.onEdit,
    },
    edit !== undefined && {
      key: 'colour',
      label: t('playlist.colour'),
      icon: Palette,
      onSelect: edit.onEdit,
    },
    { key: 'share', label: t('groups.share'), icon: Users, onSelect: () => setSharing(true) },
    page.mayOnFolder('archiveFolder', folder) && {
      key: 'archive',
      label: t('playlist.archive'),
      icon: Archive,
      destructive: true,
      onSelect: () => {
        page.acts.archiveFolder(folder)
        void leave()
      },
    },
  ]
  const more = edit?.editing ? null : (
    <MoreMenu
      label={t('playlist.more', { name })}
      actions={actions.filter((action): action is MenuAction => action !== false)}
    />
  )
  return (
    <>
      {laptop ? (
        <PlaceBar
          title={name}
          count={count}
          acts={
            edit?.editing ? (
              <Button variant="bar" onClick={edit.onDone}>
                {t('select.done')}
              </Button>
            ) : (
              <>
                {more}
                {selectButton}
              </>
            )
          }
          search={search}
        />
      ) : (
        <ScreenHeader
          title={name}
          back={
            <BackButton
              label={t('playlist.up', { name: above ? nameOf(above) : t('title') })}
              onClick={up}
            />
          }
          tools={
            edit?.editing ? null : (
              <>
                {more}
                {selectButton}
              </>
            )
          }
          edit={edit?.editing ? edit : undefined}
        />
      )}
      <ShareFolderSheet open={sharing} onOpenChange={setSharing} folder={shareOf(folder)} />
    </>
  )
}
