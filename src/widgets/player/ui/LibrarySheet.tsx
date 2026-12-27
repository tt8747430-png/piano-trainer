import { Ellipsis } from 'lucide-react'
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
import { localText, useLocale } from '@/shared/i18n'
import { cn } from '@piano/ui/lib'
import { ActionMenu, Choice, Group, NewSheet, say, sayUndo, Sheet, SheetContent } from '@piano/ui'
import { PhonePage } from '@/shared/ui'
import { Button } from '@piano/ui/primitives/button'
import { songShelves } from '../model/app-songs'

function PickRow({
  title,
  line,
  inset = false,
  onPick,
}: {
  title: string
  line: string
  inset?: boolean
  onPick(): void
}) {
  return (
    <button
      type="button"
      onClick={onPick}
      className={cn(
        '-mx-2 flex min-h-12 w-[calc(100%+1rem)] min-w-0 flex-col justify-center rounded-control py-1 pe-2 text-left hover:bg-muted',
        inset ? 'ps-6' : 'ps-2',
      )}
    >
      <span className={cn('text-pretty', !inset && 'font-semibold')}>{title}</span>
      {line ? <span className="text-muted-foreground">{line}</span> : null}
    </button>
  )
}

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
            <button
              type="button"
              onClick={onSaveAs}
              className="-ms-2 min-h-11 self-start rounded-control px-2 font-semibold text-link hover:bg-muted"
            >
              {t('chordPlayer.saveAs')}
            </button>
          </>
        ) : (
          <ul className="flex flex-col">
            {sheets.map((sheet) => {
              const label = t('chordPlayer.row.menu', { name: sheet.title })
              return (
                <li key={sheet.id} className="flex min-h-12 items-center gap-2">
                  <button
                    type="button"
                    aria-current={sheet.id === current ? 'true' : undefined}
                    onClick={() => onOpenSaved(sheet)}
                    className={cn(
                      '-ms-2 flex min-h-12 min-w-0 flex-1 items-center rounded-control px-2 text-left font-semibold text-pretty hover:bg-muted',
                      sheet.id === current && 'text-link',
                    )}
                  >
                    {sheet.title}
                  </button>
                  <ActionMenu
                    label={label}
                    align="end"
                    trigger={<Ellipsis aria-hidden />}
                    render={<Button variant="ghost" size="icon" aria-label={label} title={label} />}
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
                  />
                </li>
              )
            })}
          </ul>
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
        <ul className="flex flex-col">
          {shelfSongs.map((song) => (
            <li key={song.id}>
              {song.version ? (
                <PickRow
                  inset
                  title={localText(song.version, locale)}
                  line={t('chordPlayer.newChords')}
                  onPick={() => onOpenSong(song)}
                />
              ) : (
                <PickRow title={song.name} line={song.by} onPick={() => onOpenSong(song)} />
              )}
            </li>
          ))}
        </ul>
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
        <ul className="flex flex-col">
          {shown.map((progression) => {
            const inMinor = progressionMode(progression, minor)
            return (
              <li key={progression.id}>
                <PickRow
                  title={localText(progression.name, locale)}
                  line={progressionLine(progression, inMinor)}
                  onPick={() => onOpenProgression(progression)}
                />
              </li>
            )
          })}
        </ul>
      </Group>
    </div>
  )
  return (
    <>
      {laptop ? (
        <Sheet at={{ width: 'w-80', tall: 156 }} open={open} onOpenChange={onOpenChange}>
          <SheetContent title={t('chordPlayer.library')} tall>
            {body}
          </SheetContent>
        </Sheet>
      ) : (
        <PhonePage open={open} title={t('chordPlayer.library')} onBack={() => onOpenChange(false)}>
          {body}
        </PhonePage>
      )}
      <NewSheet
        open={renaming !== null}
        onOpenChange={(next) => (next ? null : setRenaming(null))}
        title={t('chordPlayer.row.renameTitle')}
        nameLabel={t('chordPlayer.save.name')}
        name={renaming?.name ?? ''}
        maxLength={TRACK_NAME_MAX}
        onName={(name) => setRenaming((was) => (was ? { ...was, name } : was))}
        createLabel={t('chordPlayer.row.rename')}
        onCreate={() => {
          if (renaming && renameTrack(store, renaming.id, renaming.name)) setRenaming(null)
        }}
      />
    </>
  )
}
