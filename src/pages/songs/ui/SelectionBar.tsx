import { Fragment, type ReactNode } from 'react'
import { BAR_CATALOG, barOf, useSettings, type BarAction } from '@/entities/settings'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/primitives/popover'
import { Archive, Ellipsis, Folder, FolderOutput, Heart, Trash2, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName, type ShelvedPlaylist } from '@/entities/library'
import { FloatingActions, SelectAct, SelectDock } from '@/shared/ui'
import { DropZone, useCarrying } from '@/widgets/collection'
import { Button } from '@/shared/ui/primitives/button'
import type { LibraryPage } from '../model/use-library-page'

export function SelectionBar({
  page,
  playlist,
}: {
  page: LibraryPage
  playlist: ShelvedPlaylist | null
}) {
  const { t } = useTranslation('songs')
  const nameOf = usePlaylistName()
  const carrying = useCarrying()
  const { select } = page
  const noSongs = select.songs.length === 0
  const chosen = useSettings((state) => barOf(state.bars, 'select.songs'))
  const actions: Partial<Record<BarAction, ReactNode>> = {
    favourite: (
      <SelectAct
        label={t(select.allFavourite ? 'select.unfavourite' : 'select.favourite')}
        icon={Heart}
        onClick={select.favourite}
        disabled={noSongs}
      />
    ),
    move: page.may('moveOut') ? (
      <SelectAct
        label={t('select.move')}
        icon={Folder}
        onClick={select.move}
        disabled={!select.movable}
      />
    ) : null,
    export: (
      <SelectAct
        label={t('select.export')}
        icon={Upload}
        onClick={select.export}
        disabled={noSongs}
      />
    ),
    archive: (
      <SelectAct
        label={t('select.archive')}
        icon={Archive}
        onClick={select.archive}
        disabled={!select.archivable}
        destructive
      />
    ),
    delete: page.may('deleteSong') ? (
      <SelectAct
        label={t('select.delete')}
        icon={Trash2}
        onClick={select.delete}
        disabled={!select.deletable}
        destructive
      />
    ) : null,
  }
  const allowed = (action: BarAction) => actions[action] != null
  const shown = chosen.filter(allowed)
  const rest = BAR_CATALOG['select.songs'].filter(
    (action) => !chosen.includes(action) && allowed(action),
  )
  if (carrying) {
    const parent = playlist?.parent
      ? page.layout.playlists.find((each) => each.id === playlist.parent)
      : undefined
    return (
      <FloatingActions floats>
        <div
          role="group"
          aria-label={t('drag.zones')}
          data-takes-tab-bar=""
          className="flex w-[min(24rem,calc(100vw-2rem))] gap-1 rounded-card border border-border bg-raised p-1 elevation-float"
        >
          {playlist && page.may('moveOut') ? (
            <DropZone
              zone="out"
              label={t('drag.moveOut', {
                place: parent ? nameOf(parent) : t('library.home'),
              })}
              icon={FolderOutput}
            />
          ) : null}
          <DropZone zone="archive" label={t('drag.archive')} icon={Archive} />
        </div>
      </FloatingActions>
    )
  }
  return (
    <SelectDock label={t('select.actions')}>
      {shown.map((action) => (
        <Fragment key={action}>{actions[action]}</Fragment>
      ))}
      {rest.length > 0 ? (
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                className="h-13 min-w-0 flex-1 flex-col gap-0.5 px-1 text-xs large-text:text-[3vw] font-semibold"
              />
            }
          >
            <Ellipsis aria-hidden className="size-5" />
            {t('select.more')}
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="end"
            aria-label={t('select.more')}
            className="glass flex w-auto gap-2 rounded-pill px-2 py-2"
          >
            {rest.map((action) => (
              <Fragment key={action}>{actions[action]}</Fragment>
            ))}
          </PopoverContent>
        </Popover>
      ) : null}
    </SelectDock>
  )
}
