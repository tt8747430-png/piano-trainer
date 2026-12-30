import { BAR_CATALOG, barOf, useSettings, type BarAction } from '@/entities/settings'
import {
  Archive,
  Ellipsis,
  FolderInput,
  FolderOutput,
  Heart,
  Trash2,
  Upload,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName, type ShelvedPlaylist } from '@/entities/library'
import { Toolbar, ActionMenu, Button } from '@piano/ui'
import { DropZone, useCarrying } from '@/widgets/collection'
import type { LibraryPage } from '../model/use-library-page'

interface SelectionAction {
  readonly label: string
  readonly icon: LucideIcon
  readonly run: () => void
  readonly reason: string | undefined
  readonly destructive?: boolean
}

export function SelectionBar({
  page,
  playlist,
}: {
  page: LibraryPage
  playlist: ShelvedPlaylist | null
}) {
  const { t } = useTranslation(['songs', 'common'])
  const nameOf = usePlaylistName()
  const carrying = useCarrying()
  const { select } = page
  const nothing = select.count === 0 ? t('common:notYet.select') : undefined
  const needsSong = nothing ?? (select.songs.length === 0 ? t('select.needsSong') : undefined)
  const chosen = useSettings((state) => barOf(state.bars, 'select.songs'))
  const actions: Partial<Record<BarAction, SelectionAction>> = {
    favourite: {
      label: t(select.allFavourite ? 'select.unfavourite' : 'select.favourite'),
      icon: Heart,
      run: select.favourite,
      reason: needsSong,
    },
    export: {
      label: t('select.export'),
      icon: Upload,
      run: select.export,
      reason: needsSong,
    },
    archive: {
      label: t('select.archive'),
      icon: Archive,
      run: select.archive,
      reason: nothing ?? (select.archivable ? undefined : t('select.notArchived')),
    },
    ...(page.may('moveOut')
      ? {
          move: {
            label: t('select.move'),
            icon: FolderInput,
            run: select.move,
            reason: nothing,
          },
        }
      : {}),
    ...(page.may('deleteSong')
      ? {
          delete: {
            label: t('select.delete'),
            icon: Trash2,
            run: select.delete,
            reason: nothing ?? (select.deletable ? undefined : t('select.notDeleted')),
            destructive: true,
          },
        }
      : {}),
  }
  const those = (names: readonly BarAction[]) =>
    names.flatMap((name) => {
      const action = actions[name]
      return action ? [{ name, ...action }] : []
    })
  const shown = those(chosen)
  const rest = those(BAR_CATALOG['select.songs'].filter((name) => !chosen.includes(name)))
  if (carrying) {
    const parent = playlist?.parent
      ? page.layout.playlists.find((each) => each.id === playlist.parent)
      : undefined
    return (
      <Toolbar at="selection" label={t('drag.zones')}>
        {playlist && page.may('moveOut') ? (
          <DropZone
            zone="out"
            label={parent ? t('drag.moveOut', { place: nameOf(parent) }) : t('drag.takeOut')}
            icon={FolderOutput}
          />
        ) : null}
        <DropZone zone="archive" label={t('drag.archive')} icon={Archive} />
      </Toolbar>
    )
  }
  return (
    <Toolbar at="selection" label={t('select.actions')}>
      {shown.map(({ name, run, label, icon, reason, destructive }) => (
        <Button
          key={name}
          icon={icon}
          reason={reason}
          onClick={run}
          {...(destructive ? { tone: 'destructive-ghost' } : {})}
        >
          {label}
        </Button>
      ))}
      {rest.length > 0 && rest.every(({ reason }) => reason) ? (
        <Button icon={Ellipsis} reason={rest[0]?.reason}>
          {t('select.more')}
        </Button>
      ) : (
        <ActionMenu
          label={t('select.more')}
          align="end"
          button={<Button icon={Ellipsis}>{t('select.more')}</Button>}
          actions={rest.map(({ name, run, reason, ...action }) => ({
            key: name,
            hidden: reason !== undefined,
            onSelect: run,
            ...action,
          }))}
        />
      )}
    </Toolbar>
  )
}
