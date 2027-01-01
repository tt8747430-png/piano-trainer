import type { ShelvedPlaylist } from '@/entities/library'
import { isSongCollectionId, useRepertoire } from '@/entities/piece'
import { MoveSheet } from '@/features/manage-items'
import {
  ExportSheet,
  inTurn,
  useSongFiles,
  type ExportFiles,
  type SongFiles,
} from '@/features/files'
import type { LibraryPage } from '../model/use-library-page'
import { AddSongsSheet } from './AddSongsSheet'
import { NewSongSheet } from './NewSongSheet'
import { RecordSheet } from './RecordSheet'

export function LibraryDialogs({
  page,
  playlist,
}: {
  page: LibraryPage
  playlist: ShelvedPlaylist | null
}) {
  const { pending } = page
  const repertoire = useRepertoire()
  const filesOf = useSongFiles()
  const chosen =
    pending?.kind === 'export-chosen'
      ? pending.songs.flatMap((id) => {
          const piece = repertoire.piece(id)
          return piece ? [filesOf(piece)] : []
        })
      : []
  const forEachSong = async (write: (files: SongFiles) => void | Promise<void>) => {
    await inTurn(chosen, async (files) => write(files))
  }
  const chosenFiles: ExportFiles = {
    musicXml: (format) => forEachSong((files) => files.musicXml(format)),
    midi: () => forEachSong((files) => files.midi()),
    graphics: (format) => forEachSong((files) => files.graphics(format)),
    parts: chosen.some((files) => files.parts),
  }
  const collection =
    playlist && isSongCollectionId(playlist.id) && page.may('addSong') ? playlist.id : undefined
  const shut = (open: boolean) => {
    if (!open) page.close()
  }
  return (
    <>
      <MoveSheet
        moving={pending?.kind === 'move' ? pending.moving : null}
        what={pending?.kind === 'move' ? pending.what : ''}
        onOpenChange={(open) => {
          if (open) return
          page.close()
          if (page.select.on) page.select.exit()
        }}
      />
      <AddSongsSheet to={pending?.kind === 'add-songs' ? pending.to : null} onClose={page.close} />
      <NewSongSheet
        open={pending?.kind === 'new-song' && (pending.record !== true || collection !== undefined)}
        onOpenChange={shut}
        playlist={playlist?.id ?? null}
        collection={collection}
      />
      <RecordSheet
        open={pending?.kind === 'new-song' && pending.record === true && collection === undefined}
        onOpenChange={shut}
        playlist={playlist?.id ?? null}
      />
      <ExportSheet
        subject={pending?.kind === 'export-chosen' ? pending.what : null}
        files={chosenFiles}
        onOpenChange={shut}
      />
    </>
  )
}
