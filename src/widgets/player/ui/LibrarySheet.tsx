import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ChordSheetSong } from '@/entities/book'
import {
  selectChordTrackSongs,
  TRACK_NAME_MAX,
  usePieces,
  usePiecesStoreApi,
  type PersonalSong,
} from '@/entities/piece'
import {
  progressionLine,
  progressionMode,
  progressionsByStyle,
  useProgressions,
  type Progression,
  type ProgressionStyle,
} from '@/entities/progression-library'
import { deleteTrack, duplicateTrack, renameTrack } from '@/features/manage-items'
import { localText } from '@/shared/i18n'
import { useLocale } from '@piano/ui/lib'
import {
  ActionMenu,
  Choice,
  Group,
  say,
  sayUndo,
  Sheet,
  SheetContent,
  NameDialog,
  Button,
  Row,
  AdaptiveDialog,
} from '@piano/ui'
import { songShelves } from '../model/app-songs'

export function LibrarySheet({
  open,
  onOpenChange,
  current,
  minor,
  onOpenSaved,
  onOpenSong,
  onOpenProgression,
  onSaveAs,
  laptop,
}: {
  open: boolean
  laptop: boolean
  onOpenChange(open: boolean): void
  current: string | undefined
  minor: boolean
  onOpenSaved(song: PersonalSong): void
  onOpenSong(song: ChordSheetSong): void
  onOpenProgression(progression: Progression): void
  onSaveAs(): void
}) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const store = usePiecesStoreApi()
  const sheets = usePieces(selectChordTrackSongs)
  const groups = progressionsByStyle(useProgressions()).filter(
    (group) => group.progressions.length > 0,
  )
  const [style, setStyle] = useState<ProgressionStyle>(groups[0]?.style ?? '')
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null)
  const shown = groups.find((group) => group.style === style)?.progressions ?? []
  const songs = useMemo(() => songShelves(), [])
  const [shelf, setShelf] = useState(songs[0]?.id ?? '')
  const shelfSongs = songs.find((each) => each.id === shelf)?.songs ?? []
  const remove = (sheet: PersonalSong) => {
    const undo = deleteTrack(store, sheet.id)
    if (undo) sayUndo(t('chordPlayer.row.deleted', { name: sheet.title }), undo)
  }
  const body = (
    <div className="flex flex-col gap-6">
      <Group surface="bare" title={t('chordPlayer.savedSheets')} className="gap-1">
        {sheets.length === 0 ? (
          <>
            <p className="text-pretty text-muted-foreground">{t('chordPlayer.noneSaved')}</p>
            <Button tone="link" onClick={onSaveAs} className="self-start px-0">
              {t('chordPlayer.saveAs')}
            </Button>
          </>
        ) : (
          <Group list label={t('chordPlayer.savedSheets')}>
            {sheets.map((sheet) => {
              const label = t('chordPlayer.row.menu', { name: sheet.title })
              return (
                <li key={sheet.id}>
                  <Row
                    title={sheet.title}
                    current={sheet.id === current}
                    onClick={() => onOpenSaved(sheet)}
                    controls={
                      <ActionMenu
                        label={label}
                        actions={[
                          {
                            key: 'rename',
                            label: t('chordPlayer.row.rename'),
                            onSelect: () => setRenaming({ id: sheet.id, name: sheet.title }),
                          },
                          {
                            key: 'duplicate',
                            label: t('chordPlayer.row.duplicate'),
                            onSelect: () => {
                              const copy = duplicateTrack(
                                store,
                                sheet.id,
                                t('chordPlayer.row.copy', { name: sheet.title }).slice(
                                  0,
                                  TRACK_NAME_MAX,
                                ),
                              )
                              if (!copy) say(t('chordPlayer.save.full'))
                            },
                          },
                          {
                            key: 'delete',
                            label: t('chordPlayer.row.delete'),
                            destructive: true,
                            onSelect: () => remove(sheet),
                          },
                        ]}
                        on="row"
                      />
                    }
                  />
                </li>
              )
            })}
          </Group>
        )}
      </Group>
      <Group surface="bare" title={t('chordPlayer.songs')} className="gap-3">
        <Choice
          look="chips"
          label={t('chordPlayer.songs')}
          value={shelf}
          options={songs.map((each) => ({ value: each.id, label: localText(each.name, locale) }))}
          onChange={setShelf}
        />
        <Group list label={t('chordPlayer.songs')}>
          {shelfSongs.map((song) => (
            <li key={song.id}>
              {song.version ? (
                <Row
                  lead={<span aria-hidden className="w-1" />}
                  title={localText(song.version, locale)}
                  detail={t('chordPlayer.newChords')}
                  onClick={() => onOpenSong(song)}
                />
              ) : (
                <Row title={song.name} detail={song.by} onClick={() => onOpenSong(song)} />
              )}
            </li>
          ))}
        </Group>
      </Group>
      <Group surface="bare" title={t('chordPlayer.progressions')} className="gap-3">
        <Choice
          look="chips"
          label={t('chordPlayer.progressions')}
          value={style}
          options={groups.map((group) => ({
            value: group.style,
            label: localText(group.name, locale),
          }))}
          onChange={setStyle}
        />
        <Group list label={t('chordPlayer.progressions')}>
          {shown.map((progression) => {
            const inMinor = progressionMode(progression, minor)
            return (
              <li key={progression.id}>
                <Row
                  title={localText(progression.name, locale)}
                  detail={progressionLine(progression, inMinor)}
                  onClick={() => onOpenProgression(progression)}
                />
              </li>
            )
          })}
        </Group>
      </Group>
    </div>
  )
  return (
    <>
      {laptop ? (
        <Sheet laptop="popover" width="w-80" height={156} open={open} onOpenChange={onOpenChange}>
          <SheetContent title={t('chordPlayer.library')} size="tall">
            {body}
          </SheetContent>
        </Sheet>
      ) : (
        <AdaptiveDialog
          phone="page"
          open={open}
          onOpenChange={onOpenChange}
          title={t('chordPlayer.library')}
        >
          {body}
        </AdaptiveDialog>
      )}
      <NameDialog
        open={renaming !== null}
        onOpenChange={(next) => (next ? null : setRenaming(null))}
        title={t('chordPlayer.row.renameTitle')}
        nameLabel={t('chordPlayer.save.name')}
        name={renaming?.name ?? ''}
        maxLength={TRACK_NAME_MAX}
        onName={(name) => setRenaming((was) => (was ? { ...was, name } : was))}
        submitLabel={t('chordPlayer.row.rename')}
        onSubmit={() => {
          if (renaming && renameTrack(store, renaming.id, renaming.name)) setRenaming(null)
        }}
      />
    </>
  )
}
