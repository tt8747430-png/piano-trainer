import { Ellipsis } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  selectMine,
  SHEET_NAME_MAX,
  useChordSheets,
  useChordSheetsStoreApi,
  type ChordSheetSong,
  type SavedChordSheet,
} from '@/entities/chord-sheet'
import {
  libraryByStyle,
  libraryLine,
  progressionMode,
  type LibraryProgression,
  type ProgressionStyle,
} from '@/entities/progression-library'
import { deleteSheet, duplicateSheet, renameSheet } from '@/features/manage-chord-sheets'
import { localText, useLocale } from '@/shared/i18n'
import { cn } from '@/shared/lib'
import {
  ActionMenu,
  ChoiceChips,
  MenuSection,
  NewSheet,
  PhonePage,
  Sheet,
  SheetContent,
  say,
  sayUndo,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { songShelves } from '../model/app-songs'

/**
 * The Library (R29 CP4, P13), opened from the sheet's name: My chord sheets first (each row's menu
 * Rename, Duplicate, Delete), then the app's songs with chords by collection, then its progressions by style; a tap opens one in place of the
 * sheet in hand. A popover at the name on a laptop, a page with ← on a phone.
 */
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
  /** A popover at the name from a laptop's width; a page with Back on a phone (the board's FSHEET). */
  laptop: boolean
  onOpenChange(open: boolean): void
  /** The saved sheet open, where one is. */
  current: string | undefined
  /** The key's mode a progression opens in. */
  minor: boolean
  onOpenSaved(sheet: SavedChordSheet): void
  onOpenSong(song: ChordSheetSong): void
  onOpenProgression(progression: LibraryProgression): void
  /** Save as my chord sheet…, the empty state's one act (the board's `libNone`). */
  onSaveAs(): void
}) {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const store = useChordSheetsStoreApi()
  const mine = useChordSheets(selectMine)
  const groups = libraryByStyle().filter((group) => group.progressions.length > 0)
  const [style, setStyle] = useState<ProgressionStyle>(groups[0]?.style ?? 'pop')
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null)
  const shown = groups.find((group) => group.style === style)?.progressions ?? []
  const songs = useMemo(() => songShelves(), [])
  const [shelf, setShelf] = useState(songs[0]?.id ?? '')
  const shelfSongs = songs.find((each) => each.id === shelf)?.songs ?? []
  const remove = (sheet: SavedChordSheet) => {
    const undo = deleteSheet(store, sheet.id)
    if (undo) sayUndo(t('chordPlayer.row.deleted', { name: sheet.name }), undo)
  }
  // Heads, chips and each row's words stand on one edge; a row's wash reaches 8 past it.
  const body = (
    <div className="flex flex-col gap-6">
      <MenuSection title={t('chordPlayer.mine')} className="gap-1">
        {mine.length === 0 ? (
          <>
            <p className="text-pretty text-muted-foreground">{t('chordPlayer.noneMine')}</p>
            <button
              type="button"
              onClick={onSaveAs}
              className="-ms-2 min-h-11 self-start rounded-control px-2 font-semibold text-link hover:bg-muted focus-visible:outline-3 focus-visible:outline-ring"
            >
              {t('chordPlayer.saveAs')}
            </button>
          </>
        ) : (
          <ul className="flex flex-col">
            {mine.map((sheet) => {
              const label = t('chordPlayer.row.menu', { name: sheet.name })
              return (
                <li key={sheet.id} className="flex min-h-12 items-center gap-2">
                  <button
                    type="button"
                    aria-current={sheet.id === current ? 'true' : undefined}
                    onClick={() => onOpenSaved(sheet)}
                    className={cn(
                      '-ms-2 flex min-h-12 min-w-0 flex-1 items-center rounded-control px-2 text-left font-semibold text-pretty hover:bg-muted focus-visible:outline-3 focus-visible:outline-ring',
                      sheet.id === current && 'text-link',
                    )}
                  >
                    {sheet.name}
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
                        onSelect: () => setRenaming({ id: sheet.id, name: sheet.name }),
                      },
                      {
                        key: 'duplicate',
                        label: t('chordPlayer.row.duplicate'),
                        // The copy stands under its sheet; a full list says so, as Save does.
                        onSelect: () => {
                          const copy = duplicateSheet(
                            store,
                            sheet.id,
                            t('chordPlayer.row.copy', { name: sheet.name }).slice(
                              0,
                              SHEET_NAME_MAX,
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
      </MenuSection>
      <MenuSection title={t('chordPlayer.songs')} className="gap-3">
        <ChoiceChips
          label={t('chordPlayer.songs')}
          value={shelf}
          options={songs.map((each) => ({ value: each.id, label: localText(each.name, locale) }))}
          onChange={setShelf}
        />
        <ul className="flex flex-col">
          {shelfSongs.map((song) => (
            <li key={song.id}>
              <button
                type="button"
                onClick={() => onOpenSong(song)}
                className="-mx-2 flex min-h-12 w-[calc(100%+1rem)] min-w-0 flex-col justify-center rounded-control px-2 py-1 text-left hover:bg-muted focus-visible:outline-3 focus-visible:outline-ring"
              >
                <span className="font-semibold text-pretty">{song.name}</span>
                {song.by ? <span className="text-muted-foreground">{song.by}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      </MenuSection>
      <MenuSection title={t('chordPlayer.progressions')} className="gap-3">
        <ChoiceChips
          label={t('chordPlayer.progressions')}
          value={style}
          options={groups.map((group) => ({
            value: group.style,
            label: t(`progressions.style.${group.style}`),
          }))}
          onChange={setStyle}
        />
        <ul className="flex flex-col">
          {shown.map((progression) => {
            const inMinor = progressionMode(progression, minor)
            return (
              <li key={progression.id}>
                <button
                  type="button"
                  onClick={() => onOpenProgression(progression)}
                  className="-mx-2 flex min-h-12 w-[calc(100%+1rem)] min-w-0 flex-col justify-center rounded-control px-2 py-1 text-left hover:bg-muted focus-visible:outline-3 focus-visible:outline-ring"
                >
                  <span className="font-semibold text-pretty">
                    {localText(progression.name, locale)}
                  </span>
                  <span className="text-muted-foreground">{libraryLine(progression, inMinor)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </MenuSection>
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
        <PhonePage
          open={open}
          title={t('chordPlayer.library')}
          onBack={() => onOpenChange(false)}
          onOpenChange={onOpenChange}
        >
          {body}
        </PhonePage>
      )}
      <NewSheet
        open={renaming !== null}
        onOpenChange={(next) => (next ? null : setRenaming(null))}
        title={t('chordPlayer.row.renameTitle')}
        nameLabel={t('chordPlayer.save.name')}
        name={renaming?.name ?? ''}
        maxLength={SHEET_NAME_MAX}
        onName={(name) => setRenaming((was) => (was ? { ...was, name } : was))}
        createLabel={t('chordPlayer.row.rename')}
        onCreate={() => {
          if (renaming && renameSheet(store, renaming.id, renaming.name)) setRenaming(null)
        }}
      />
    </>
  )
}
